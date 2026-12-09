const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    therapist_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Therapist',
      required: true,
      index: true,
    },
    client_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: true,
      index: true,
    },
    serviceTitle: { type: String, default: 'Individual Therapy Session' },
    startTime: { type: Date, required: true, index: true },
    endTime: { type: Date, required: true },
    durationMin: { type: Number, required: true, enum: [30, 45, 60, 90], default: 60 },
    status: {
      type: String,
      enum: ['pending_payment', 'scheduled', 'completed', 'cancelled', 'no_show'],
      default: 'scheduled',
    },
    meetingLink: { type: String, default: '' },
    clientTimezone: { type: String, default: 'Asia/Kolkata' },
    payment_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    client_package_id: { type: mongoose.Schema.Types.ObjectId, ref: 'ClientPackage' },
    feeInr: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Compound index to help prevent double-booking overlapping exact slots for a therapist
sessionSchema.index({ therapist_id: 1, startTime: 1, status: 1 });

module.exports = mongoose.model('Session', sessionSchema);
