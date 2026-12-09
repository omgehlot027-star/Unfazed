const express = require('express');
const noteController = require('../controllers/noteController');
const { protectTherapist } = require('../middleware/authMiddleware');

const router = express.Router();

// Client-facing shared notes ONLY (never returns private clinical notes)
router.get('/client/:clientId/shared', noteController.getClientSharedNotes);

// Therapist clinical notes
router.get('/', protectTherapist, noteController.listTherapistNotes);
router.post('/', protectTherapist, noteController.createNote);

module.exports = router;
