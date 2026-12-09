const express = require('express');
const therapistController = require('../controllers/therapistController');
const { protectTherapist } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/public/:slug', therapistController.getPublicBySlug);
router.post('/public/:slug/inquiries', therapistController.submitPublicInquiry);

router.put('/me', protectTherapist, therapistController.updateProfile);
router.get('/me/leads', protectTherapist, therapistController.getLeads);
router.get('/me/notifications', protectTherapist, therapistController.getNotificationLog);

module.exports = router;
