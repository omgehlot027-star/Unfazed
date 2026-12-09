const Therapist = require('../models/Therapist');
const Package = require('../models/Package');
const { generateUniqueSlug } = require('../utils/generateSlug');
const { createLeadForTherapist, listLeadsForTherapist } = require('../services/leadDistributionService');
const { getRecentNotifications } = require('../services/notificationService');

/**
 * Public branded link endpoint: GET /api/therapists/public/:slug
 */
exports.getPublicBySlug = async (req, res, next) => {
  try {
    const therapist = await Therapist.findOne({ slug: req.params.slug.toLowerCase() })
      .select('-password_hash -email')
      .lean();

    if (!therapist) {
      return res.status(404).json({ message: 'Therapist page not found' });
    }

    const packages = await Package.find({ therapist_id: therapist._id, active: true }).lean();

    res.json({ therapist, packages });
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'credentials',
      'headline',
      'bio',
      'city',
      'specializations',
      'languages',
      'yearsExperience',
      'sessionFeeInr',
      'services',
      'gstNumber',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        req.therapist[field] = req.body[field];
      }
    }

    if (req.body.slug && req.body.slug !== req.therapist.slug) {
      const taken = await Therapist.exists({
        slug: req.body.slug.toLowerCase(),
        _id: { $ne: req.therapist._id },
      });
      if (taken) {
        return res.status(409).json({ message: 'This branded link slug is already taken' });
      }
      req.therapist.slug = await generateUniqueSlug(req.body.slug);
    }

    await req.therapist.save();
    res.json({ therapist: req.therapist });
  } catch (err) {
    next(err);
  }
};

exports.submitPublicInquiry = async (req, res, next) => {
  try {
    const therapist = await Therapist.findOne({ slug: req.params.slug.toLowerCase() });
    if (!therapist) {
      return res.status(404).json({ message: 'Therapist not found' });
    }

    const lead = await createLeadForTherapist({
      therapistId: therapist._id,
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      concern: req.body.concern,
      source: 'branded_link',
    });

    res.status(201).json({ lead, message: 'Inquiry sent to therapist' });
  } catch (err) {
    next(err);
  }
};

exports.getLeads = async (req, res, next) => {
  try {
    const leads = await listLeadsForTherapist(req.therapistId);
    res.json({ leads });
  } catch (err) {
    next(err);
  }
};

exports.getNotificationLog = async (req, res, next) => {
  try {
    res.json({ notifications: getRecentNotifications() });
  } catch (err) {
    next(err);
  }
};
