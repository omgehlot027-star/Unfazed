const mongoose = require('mongoose');

const weeklyWindowSchema = new mongoose.Schema(
  {
    dayOfWeek: { type: Number, min: 0, max: 6, required: true }, // 0=Sun..6=Sat
    enabled: { type: Boolean, default: true },
    startTime: { type: String, required: true, default: '10:00' }, // HH:mm in therapist timezone
    endTime: { type: String, required: true, default: '18:00' },
  },
  { _id: false }
);

const overrideSchema = new mongoose.Schema(
  {
    date: { type: String, required: true }, // YYYY-MM-DD
    isBlocked: { type: Boolean, default: false },
    slots: [{ startTime: String, endTime: String }],
    note: { type: String, default: '' },
  },
  { _id: true }
);

const availabilitySchema = new mongoose.Schema(
  {
    therapist_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Therapist',
      required: true,
      unique: true,
    },
    timezone: { type: String, default: 'Asia/Kolkata' },
    bufferMinutes: { type: Number, default: 15, min: 0, max: 60 },
    defaultDurationMin: { type: Number, enum: [30, 45, 60, 90], default: 60 },
    weeklyTemplate: {
      type: [weeklyWindowSchema],
      default: [
        { dayOfWeek: 1, enabled: true, startTime: '10:00', endTime: '18:00' },
        { dayOfWeek: 2, enabled: true, startTime: '10:00', endTime: '18:00' },
        { dayOfWeek: 3, enabled: true, startTime: '10:00', endTime: '18:00' },
        { dayOfWeek: 4, enabled: true, startTime: '10:00', endTime: '18:00' },
        { dayOfWeek: 5, enabled: true, startTime: '10:00', endTime: '17:00' },
        { dayOfWeek: 6, enabled: true, startTime: '10:00', endTime: '14:00' },
        { dayOfWeek: 0, enabled: false, startTime: '10:00', endTime: '14:00' },
      ],
    },
    overrides: [overrideSchema],
    waitlist: [
      {
        name: String,
        email: String,
        preferredDate: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Availability', availabilitySchema);
