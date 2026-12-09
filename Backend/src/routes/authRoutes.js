const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { protectTherapist } = require('../middleware/authMiddleware');

const router = express.Router();

router.post(
  '/register',
  [
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
    body('name').notEmpty().trim(),
  ],
  authController.register
);

router.post('/login', authController.login);
router.get('/me', protectTherapist, authController.me);
router.get('/entitlements', protectTherapist, authController.getEntitlements);
router.patch('/tier', protectTherapist, authController.updateTier);

module.exports = router;
