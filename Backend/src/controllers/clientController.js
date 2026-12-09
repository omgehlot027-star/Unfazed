const Client = require('../models/Client');
const Session = require('../models/Session');
const Payment = require('../models/Payment');
const SessionNote = require('../models/SessionNote');

exports.listClients = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = { therapist_id: req.therapistId };

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
      ];
    }

    const clients = await Client.find(filter).sort({ updatedAt: -1 }).lean();
    res.json({ clients });
  } catch (err) {
    next(err);
  }
};

exports.createClient = async (req, res, next) => {
  try {
    const client = await Client.create({
      therapist_id: req.therapistId,
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone || '',
      timezone: req.body.timezone || 'Asia/Kolkata',
      status: req.body.status || 'onboarding',
      tags: req.body.tags || [],
    });

    res.status(201).json({ client });
  } catch (err) {
    next(err);
  }
};

/**
 * Aggregated individual client profile: details + sessions + payments + notes.
 */
exports.getClientProfile = async (req, res, next) => {
  try {
    const client = await Client.findOne({
      _id: req.params.clientId,
      therapist_id: req.therapistId,
    }).lean();

    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    const [sessions, payments, notes] = await Promise.all([
      Session.find({ therapist_id: req.therapistId, client_id: client._id }).sort({ startTime: -1 }).lean(),
      Payment.find({ therapist_id: req.therapistId, client_id: client._id }).sort({ createdAt: -1 }).lean(),
      SessionNote.find({ therapist_id: req.therapistId, client_id: client._id }).sort({ createdAt: -1 }).lean(),
    ]);

    res.json({ client, sessions, payments, notes });
  } catch (err) {
    next(err);
  }
};

exports.updateClient = async (req, res, next) => {
  try {
    const client = await Client.findOneAndUpdate(
      { _id: req.params.clientId, therapist_id: req.therapistId },
      {
        $set: {
          status: req.body.status,
          tags: req.body.tags,
          phone: req.body.phone,
        },
      },
      { new: true, runValidators: true }
    );

    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    res.json({ client });
  } catch (err) {
    next(err);
  }
};

/**
 * Client-facing intake & digital consent audit endpoint.
 */
exports.submitIntakeAndConsent = async (req, res, next) => {
  try {
    const { therapistId, name, email, phone, intake, consentAccepted } = req.body;
    if (!consentAccepted) {
      return res.status(400).json({ message: 'Digital consent must be accepted before session one' });
    }

    let client = await Client.findOne({ therapist_id: therapistId, email: String(email).toLowerCase() });
    if (!client) {
      client = new Client({
        therapist_id: therapistId,
        name,
        email,
        phone: phone || '',
        status: 'active',
      });
    }

    client.intake = {
      ...intake,
      submittedAt: new Date(),
    };
    client.consent = {
      accepted: true,
      timestamp: new Date(),
      version: 'v1.0-india-dpdp',
      ipAddress: req.ip || '',
    };
    if (client.status === 'onboarding') {
      client.status = 'active';
    }

    await client.save();
    res.json({ client, message: 'Intake and digital consent recorded' });
  } catch (err) {
    next(err);
  }
};
