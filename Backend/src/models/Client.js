const mongoose = require('mongoose');

const intakeSchema = new mongoose.Schema(
  {
    age: { type: Number },
    pronouns: { type: String, default: '' },
    city: { type: String, default: '' },
    emergencyContactName: { type: String, default: '' },
    emergencyContactPhone: { type: String, default: '' },
    presentingConcern: { type: String, default: '' },
    therapyHistory: { type: String, default: '' },
    goals: { type: String, default: '' },
    customFields: { type: mongoose.Schema.Types.Mixed, default: {} },
    submittedAt: { type: Date },
  },
  { _id: false }
);

const consentSchema = new mongoose.Schema(
  {
    accepted: { type: Boolean, default: false },
    timestamp: { type: Date },
    version: { type: String, default: 'v1.0-india-dpdp' },
    ipAddress: { type: String, default: '' },
  },
  { _id: false }
);

const clientSchema = new mongoose.Schema(
  {
    therapist_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Therapist',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: '' },
    timezone: { type: String, default: 'Asia/Kolkata' },
    status: {
      type: String,
      enum: ['active', 'onboarding', 'paused', 'archived'],
      default: 'onboarding',
    },
    tags: [{ type: String, trim: true }],
    intake: { type: intakeSchema, default: () => ({}) },
    consent: { type: consentSchema, default: () => ({}) },
    lastSessionAt: { type: Date },
  },
  { timestamps: true }
);

clientSchema.index({ therapist_id: 1, email: 1 }, { unique: true });

module.exports = mongoose.model('Client', clientSchema);
