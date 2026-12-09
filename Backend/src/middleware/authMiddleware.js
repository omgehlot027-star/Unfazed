const jwt = require('jsonwebtoken');
const Therapist = require('../models/Therapist');

/**
 * Verifies Bearer JWT token and attaches req.therapist.
 */
async function protectTherapist(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authorization token missing' });
    }

    const token = authHeader.slice(7);
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'unfazed_dev_jwt_secret_change_in_production'
    );

    const therapist = await Therapist.findById(decoded.id);
    if (!therapist) {
      return res.status(401).json({ message: 'Therapist account no longer exists' });
    }

    req.therapist = therapist;
    req.therapistId = therapist._id.toString();
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

module.exports = { protectTherapist };
