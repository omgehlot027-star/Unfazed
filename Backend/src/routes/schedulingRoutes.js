const express = require('express');
const schedulingController = require('../controllers/schedulingController');
const { protectTherapist } = require('../middleware/authMiddleware');

const router = express.Router();

// Public client booking endpoints
router.get('/public/:slug/slots', schedulingController.getPublicSlots);
router.post('/book', schedulingController.bookSlot);
router.post('/public/:slug/waitlist', schedulingController.joinWaitlist);

// Therapist availability & session management
router.get('/availability', protectTherapist, schedulingController.getAvailability);
router.put('/availability', protectTherapist, schedulingController.updateAvailability);
router.get('/sessions', protectTherapist, schedulingController.listTherapistSessions);
router.patch('/sessions/:sessionId/status', protectTherapist, schedulingController.updateSessionStatus);

module.exports = router;
