const crypto = require('crypto');
const Payment = require('../models/Payment');
const Package = require('../models/Package');
const ClientPackage = require('../models/ClientPackage');
const Client = require('../models/Client');
const Therapist = require('../models/Therapist');
const { getRazorpayClient } = require('../config/razorpay');
const { getConfigForTherapist } = require('../services/entitlementService');
const { generateInvoicePdfBuffer } = require('../services/invoiceService');
const { emitDomainEvent } = require('../services/notificationService');

exports.listPackages = async (req, res, next) => {
  try {
    const filter = req.therapistId
      ? { therapist_id: req.therapistId }
      : { therapist_id: req.params.therapistId, active: true };
    const packages = await Package.find(filter).sort({ sessionCount: 1 }).lean();
    res.json({ packages });
  } catch (err) {
    next(err);
  }
};

exports.createPackage = async (req, res, next) => {
  try {
    const { title, description, sessionCount, totalAmount, validityDays } = req.body;
    const perSessionRate = Math.round(Number(totalAmount) / Number(sessionCount));
    const pkg = await Package.create({
      therapist_id: req.therapistId,
      title,
      description,
      sessionCount: Number(sessionCount),
      totalAmount: Number(totalAmount),
      perSessionRate,
      validityDays: Number(validityDays || 90),
    });
    res.status(201).json({ package: pkg });
  } catch (err) {
    next(err);
  }
};

exports.createOrder = async (req, res, next) => {
  try {
    const { therapistId, clientId, sessionId, packageId, amountInr } = req.body;
    const { config } = await getConfigForTherapist(therapistId);
    const feePct = config?.platformFeePercent ?? 2;

    const amount = Number(amountInr);
    const platform_fee = Math.round((amount * feePct) / 100);
    const net_amount = Math.max(0, amount - platform_fee);

    let gateway_order_id = `order_test_${Date.now()}`;
    const rzp = getRazorpayClient();

    if (rzp) {
      const order = await rzp.orders.create({
        amount: amount * 100,
        currency: 'INR',
        receipt: `unfazed_${Date.now()}`,
      });
      gateway_order_id = order.id;
    }

    const payment = await Payment.create({
      therapist_id: therapistId,
      client_id: clientId,
      session_id: sessionId || undefined,
      package_id: packageId || undefined,
      amount,
      platform_fee,
      gst_amount: 0,
      net_amount,
      gateway_order_id,
      invoiceNumber: `UNF-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`,
      status: 'created',
    });

    res.status(201).json({
      payment,
      razorpayOrderId: gateway_order_id,
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder_key',
      testMode: !rzp,
    });
  } catch (err) {
    next(err);
  }
};

async function finalizePayment(payment, gatewayTransactionId) {
  payment.status = 'paid';
  payment.gateway_transaction_id = gatewayTransactionId || `pay_test_${Date.now()}`;
  payment.paidAt = new Date();
  await payment.save();

  if (payment.package_id) {
    const pkg = await Package.findById(payment.package_id);
    if (pkg) {
      const expiresAt = new Date(Date.now() + (pkg.validityDays || 90) * 86400000);
      await ClientPackage.create({
        client_id: payment.client_id,
        therapist_id: payment.therapist_id,
        package_id: pkg._id,
        payment_id: payment._id,
        totalSessions: pkg.sessionCount,
        remainingSessions: pkg.sessionCount,
        expiresAt,
      });
    }
  }

  const [therapist, client] = await Promise.all([
    Therapist.findById(payment.therapist_id).lean(),
    Client.findById(payment.client_id).lean(),
  ]);

  await emitDomainEvent('PAYMENT_RECEIVED', {
    clientName: client?.name || 'Client',
    recipientEmail: client?.email,
    therapistName: therapist?.name || 'Therapist',
    amount: payment.amount,
    invoiceNumber: payment.invoiceNumber,
  });

  return payment;
}

exports.confirmPayment = async (req, res, next) => {
  try {
    const { paymentId, razorpayPaymentId } = req.body;
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return res.status(404).json({ message: 'Payment record not found' });
    }

    await finalizePayment(payment, razorpayPaymentId);
    res.json({ payment });
  } catch (err) {
    next(err);
  }
};

exports.razorpayWebhook = async (req, res, next) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || 'rzp_webhook_placeholder_secret';
    const signature = req.headers['x-razorpay-signature'];

    if (signature && !secret.includes('placeholder')) {
      const expected = crypto
        .createHmac('sha256', secret)
        .update(JSON.stringify(req.body))
        .digest('hex');

      if (expected !== signature) {
        return res.status(400).json({ message: 'Invalid webhook signature' });
      }
    }

    const orderId = req.body?.payload?.payment?.entity?.order_id || req.body?.order_id;
    const txId = req.body?.payload?.payment?.entity?.id || req.body?.payment_id;

    if (orderId) {
      const payment = await Payment.findOne({ gateway_order_id: orderId });
      if (payment && payment.status !== 'paid') {
        await finalizePayment(payment, txId);
      }
    }

    res.json({ received: true });
  } catch (err) {
    next(err);
  }
};

exports.listTherapistPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ therapist_id: req.therapistId })
      .populate('client_id', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ payments });
  } catch (err) {
    next(err);
  }
};

exports.downloadInvoice = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.paymentId).lean();
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    const [therapist, client] = await Promise.all([
      Therapist.findById(payment.therapist_id).lean(),
      Client.findById(payment.client_id).lean(),
    ]);

    const pdfBuffer = await generateInvoicePdfBuffer({
      payment,
      therapist,
      client,
      description: payment.package_id
        ? 'Therapy Session Package'
        : 'Individual Psychological Counselling Session',
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${payment.invoiceNumber || 'unfazed-invoice'}.pdf"`
    );
    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
};
