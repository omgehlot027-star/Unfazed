const Availability = require('../models/Availability');
const Session = require('../models/Session');
const Client = require('../models/Client');
const Therapist = require('../models/Therapist');
const { emitDomainEvent } = require('../services/notificationService');

function timeStrToMinutes(timeStr) {
  const [hh, mm] = String(timeStr).split(':').map(Number);
  return hh * 60 + mm;
}

function minutesToTimeStr(totalMinutes) {
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const mm = String(totalMinutes % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Computes open booking slots for a given date (YYYY-MM-DD) in therapist's IST baseline,
 * removing already-booked overlapping sessions and respecting bufferMinutes.
 */
async function computeOpenSlots(therapistId, dateStr, durationMin = 60) {
  let availability = await Availability.findOne({ therapist_id: therapistId }).lean();
  if (!availability) {
    availability = await Availability.create({ therapist_id: therapistId });
  }

  const targetDate = new Date(`${dateStr}T00:00:00+05:30`);
  const dayOfWeek = targetDate.getDay();

  const override = (availability.overrides || []).find((o) => o.date === dateStr);
  if (override?.isBlocked) {
    return { slots: [], timezone: availability.timezone, isBlocked: true };
  }

  const window = (availability.weeklyTemplate || []).find((w) => w.dayOfWeek === dayOfWeek);
  if (!window || !window.enabled) {
    return { slots: [], timezone: availability.timezone, isBlocked: false };
  }

  const startMin = timeStrToMinutes(window.startTime);
  const endMin = timeStrToMinutes(window.endTime);
  const buffer = availability.bufferMinutes || 0;
  const step = Number(durationMin) + buffer;

  const dayStart = new Date(`${dateStr}T00:00:00+05:30`);
  const dayEnd = new Date(`${dateStr}T23:59:59+05:30`);

  const existingSessions = await Session.find({
    therapist_id: therapistId,
    status: { $in: ['scheduled', 'pending_payment'] },
    startTime: { $lt: dayEnd },
    endTime: { $gt: dayStart },
  }).lean();

  const slots = [];
  for (let m = startMin; m + Number(durationMin) <= endMin; m += step) {
    const startLabel = minutesToTimeStr(m);
    const endLabel = minutesToTimeStr(m + Number(durationMin));
    const slotStart = new Date(`${dateStr}T${startLabel}:00+05:30`);
    const slotEnd = new Date(`${dateStr}T${endLabel}:00+05:30`);

    const overlaps = existingSessions.some(
      (s) => new Date(s.startTime) < slotEnd && new Date(s.endTime) > slotStart
    );

    if (!overlaps) {
      slots.push({
        startIso: slotStart.toISOString(),
        endIso: slotEnd.toISOString(),
        istLabel: `${startLabel} – ${endLabel}`,
        durationMin: Number(durationMin),
      });
    }
  }

  return { slots, timezone: availability.timezone, bufferMinutes: buffer };
}

exports.getAvailability = async (req, res, next) => {
  try {
    let availability = await Availability.findOne({ therapist_id: req.therapistId });
    if (!availability) {
      availability = await Availability.create({ therapist_id: req.therapistId });
    }
    res.json({ availability });
  } catch (err) {
    next(err);
  }
};

exports.updateAvailability = async (req, res, next) => {
  try {
    const { timezone, bufferMinutes, defaultDurationMin, weeklyTemplate, overrides } = req.body;
    const availability = await Availability.findOneAndUpdate(
      { therapist_id: req.therapistId },
      {
        $set: {
          ...(timezone && { timezone }),
          ...(bufferMinutes !== undefined && { bufferMinutes }),
          ...(defaultDurationMin && { defaultDurationMin }),
          ...(weeklyTemplate && { weeklyTemplate }),
          ...(overrides && { overrides }),
        },
      },
      { new: true, upsert: true }
    );
    res.json({ availability });
  } catch (err) {
    next(err);
  }
};

exports.getPublicSlots = async (req, res, next) => {
  try {
    const therapist = await Therapist.findOne({ slug: req.params.slug.toLowerCase() }).lean();
    if (!therapist) {
      return res.status(404).json({ message: 'Therapist not found' });
    }

    const dateStr = req.query.date || new Date().toISOString().slice(0, 10);
    const durationMin = Number(req.query.duration || 60);

    const data = await computeOpenSlots(therapist._id, dateStr, durationMin);
    res.json(data);
  } catch (err) {
    next(err);
  }
};

exports.bookSlot = async (req, res, next) => {
  try {
    const { slug, clientName, clientEmail, clientPhone, startIso, durationMin = 60, serviceTitle, clientTimezone } = req.body;
    const therapist = await Therapist.findOne({ slug: String(slug).toLowerCase() });
    if (!therapist) {
      return res.status(404).json({ message: 'Therapist not found' });
    }

    const startTime = new Date(startIso);
    const endTime = new Date(startTime.getTime() + Number(durationMin) * 60 * 1000);

    // Double-booking prevention check
    const conflict = await Session.findOne({
      therapist_id: therapist._id,
      status: { $in: ['scheduled', 'pending_payment'] },
      startTime: { $lt: endTime },
      endTime: { $gt: startTime },
    });

    if (conflict) {
      return res.status(409).json({
        message: 'This slot was just booked by someone else. Please pick another open time.',
      });
    }

    let client = await Client.findOne({
      therapist_id: therapist._id,
      email: String(clientEmail).toLowerCase(),
    });

    if (!client) {
      client = await Client.create({
        therapist_id: therapist._id,
        name: clientName,
        email: clientEmail,
        phone: clientPhone || '',
        timezone: clientTimezone || 'Asia/Kolkata',
        status: 'onboarding',
      });
    }

    const session = await Session.create({
      therapist_id: therapist._id,
      client_id: client._id,
      serviceTitle: serviceTitle || 'Individual Therapy Session',
      startTime,
      endTime,
      durationMin: Number(durationMin),
      status: 'scheduled',
      meetingLink: `https://meet.unfazed.in/${therapist.slug}-${Date.now().toString(36)}`,
      clientTimezone: clientTimezone || 'Asia/Kolkata',
      feeInr: therapist.sessionFeeInr || 1800,
    });

    client.lastSessionAt = startTime;
    await client.save();

    await emitDomainEvent('BOOKING_CONFIRMED', {
      clientName: client.name,
      recipientEmail: client.email,
      recipientPhone: client.phone,
      therapistName: therapist.name,
      timeLabel: startTime.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    });

    res.status(201).json({ session, client });
  } catch (err) {
    next(err);
  }
};

exports.joinWaitlist = async (req, res, next) => {
  try {
    const therapist = await Therapist.findOne({ slug: req.params.slug.toLowerCase() });
    if (!therapist) return res.status(404).json({ message: 'Therapist not found' });

    const availability = await Availability.findOneAndUpdate(
      { therapist_id: therapist._id },
      {
        $push: {
          waitlist: {
            name: req.body.name,
            email: req.body.email,
            preferredDate: req.body.preferredDate,
          },
        },
      },
      { new: true, upsert: true }
    );

    res.status(201).json({
      message: 'Added to waitlist. You will be notified if a slot frees up.',
      waitlistCount: availability.waitlist.length,
    });
  } catch (err) {
    next(err);
  }
};

exports.listTherapistSessions = async (req, res, next) => {
  try {
    const sessions = await Session.find({ therapist_id: req.therapistId })
      .populate('client_id', 'name email phone status')
      .sort({ startTime: -1 })
      .lean();
    res.json({ sessions });
  } catch (err) {
    next(err);
  }
};

exports.updateSessionStatus = async (req, res, next) => {
  try {
    const session = await Session.findOneAndUpdate(
      { _id: req.params.sessionId, therapist_id: req.therapistId },
      { $set: { status: req.body.status } },
      { new: true, runValidators: true }
    );

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    res.json({ session });
  } catch (err) {
    next(err);
  }
};
