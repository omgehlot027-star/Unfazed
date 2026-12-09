const express = require('express');
const paymentController = require('../controllers/paymentController');
const { protectTherapist } = require('../middleware/authMiddleware');
const { requireEntitlement } = require('../middleware/entitlementMiddleware');

const router = express.Router();

// Public / client checkout & webhook endpoints
router.get('/packages/public/:therapistId', paymentController.listPackages);
router.post('/create-order', paymentController.createOrder);
router.post('/confirm', paymentController.confirmPayment);
router.post('/webhook/razorpay', paymentController.razorpayWebhook);
router.get('/:paymentId/invoice', paymentController.downloadInvoice);

// Therapist billing & package management
router.get('/', protectTherapist, paymentController.listTherapistPayments);
router.get('/packages', protectTherapist, paymentController.listPackages);
router.post(
  '/packages',
  protectTherapist,
  requireEntitlement('packagesBilling'),
  paymentController.createPackage
);

module.exports = router;
