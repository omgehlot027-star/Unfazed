const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const Therapist = require('../models/Therapist');
const Availability = require('../models/Availability');
const SubscriptionTierConfig = require('../models/SubscriptionTierConfig');
const { generateUniqueSlug } = require('../utils/generateSlug');
const { getTherapistEntitlements, ensureDefaultTierConfigs } = require('../services/entitlementService');

function signToken(therapistId) {
  return jwt.sign(
    { id: therapistId },
    process.env.JWT_SECRET || 'unfazed_dev_jwt_secret_change_in_production',
    { expiresIn: '7d' }
  );
}

exports.register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Invalid input', errors: errors.array() });
    }

    const { email, password, name, city, specializations, languages } = req.body;
    const existing = await Therapist.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    await ensureDefaultTierConfigs();
    const slug = await generateUniqueSlug(name);
    const password_hash = await bcrypt.hash(password, 10);

    const therapist = await Therapist.create({
      email,
      password_hash,
      name,
      slug,
      city: city || 'Bengaluru',
      specializations: specializations || ['Anxiety & Burnout', 'Life Transitions'],
      languages: languages || ['English', 'Hindi'],
      services: [
        {
          title: 'Initial Consultation & Assessment',
          durationMin: 60,
          priceInr: 1800,
          mode: 'Video',
          description: 'A gentle first conversation to understand your story and set goals together.',
        },
        {
          title: 'Ongoing Individual Therapy',
          durationMin: 45,
          priceInr: 1500,
          mode: 'Video',
          description: 'Structured weekly or bi-weekly therapy tailored to your pace.',
        },
      ],
    });

    await Availability.create({ therapist_id: therapist._id });

    const entitlements = await getTherapistEntitlements(therapist._id);
    const token = signToken(therapist._id);

    const safeTherapist = therapist.toObject();
    delete safeTherapist.password_hash;

    res.status(201).json({ token, therapist: safeTherapist, entitlements });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const therapist = await Therapist.findOne({ email: String(email || '').toLowerCase() }).select('+password_hash');

    if (!therapist) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const match = await bcrypt.compare(String(password || ''), therapist.password_hash);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const entitlements = await getTherapistEntitlements(therapist._id);
    const token = signToken(therapist._id);
    const safeTherapist = therapist.toObject();
    delete safeTherapist.password_hash;

    res.json({ token, therapist: safeTherapist, entitlements });
  } catch (err) {
    next(err);
  }
};

exports.me = async (req, res, next) => {
  try {
    const entitlements = await getTherapistEntitlements(req.therapistId);
    res.json({ therapist: req.therapist, entitlements });
  } catch (err) {
    next(err);
  }
};

exports.getEntitlements = async (req, res, next) => {
  try {
    const entitlements = await getTherapistEntitlements(req.therapistId);
    res.json(entitlements);
  } catch (err) {
    next(err);
  }
};

exports.updateTier = async (req, res, next) => {
  try {
    const { tierKey } = req.body;
    await ensureDefaultTierConfigs();
    const tierExists = await SubscriptionTierConfig.findOne({ tierKey });
    if (!tierExists) {
      return res.status(400).json({ message: 'Requested subscription tier config not found' });
    }

    req.therapist.subscriptionTier = tierExists.tierKey;
    await req.therapist.save();

    const entitlements = await getTherapistEntitlements(req.therapistId);
    res.json({ therapist: req.therapist, entitlements });
  } catch (err) {
    next(err);
  }
};
