const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    therapist_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Therapist',
      required: true,
      index: true,
    },
    client_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: true,
    },
    session_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Session' },
    package_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Package' },
    amount: { type: Number, required: true, min: 0 }, // Gross INR
    platform_fee: { type: Number, required: true, default: 0 },
    gst_amount: { type: Number, required: true, default: 0 },
    net_amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR' },
    gateway_order_id: { type: String, default: '' },
    gateway_transaction_id: { type: String, default: '' },
    invoiceNumber: { type: String, default: '' },
    status: {
      type: String,
      enum: ['created', 'paid', 'failed', 'refunded'],
      default: 'created',
      index: true,
    },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', paymentSchema);
