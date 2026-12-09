const express = require('express');
const clientController = require('../controllers/clientController');
const { protectTherapist } = require('../middleware/authMiddleware');
const { requireEntitlement } = require('../middleware/entitlementMiddleware');

const router = express.Router();

// Client-facing intake & digital consent
router.post('/intake', clientController.submitIntakeAndConsent);

// Therapist CRM routes
router.get('/', protectTherapist, clientController.listClients);
router.post('/', protectTherapist, requireEntitlement('add_active_client'), clientController.createClient);
router.get('/:clientId', protectTherapist, clientController.getClientProfile);
router.patch('/:clientId', protectTherapist, clientController.updateClient);

module.exports = router;
