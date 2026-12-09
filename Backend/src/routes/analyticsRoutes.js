const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const { protectTherapist } = require('../middleware/authMiddleware');
const { requireEntitlement } = require('../middleware/entitlementMiddleware');

const router = express.Router();

router.get(
  '/overview',
  protectTherapist,
  requireEntitlement('advancedAnalytics'),
  analyticsController.getPracticeAnalytics
);

module.exports = router;
