const mongoose = require('mongoose');

const serviceOfferingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    durationMin: { type: Number, required: true, enum: [30, 45, 60, 90], default: 50 },
    priceInr: { type: Number, required: true, min: 0 },
    mode: { type: String, enum: ['Video', 'In-Person', 'Hybrid'], default: 'Video' },
    description: { type: String, default: '' },
  },
  { _id: true }
);

const therapistSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true, select: false },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    credentials: { type: String, default: 'M.Phil Clinical Psychology, RCI Registered' },
    headline: { type: String, default: 'Calm, evidence-based therapy for adults & young professionals' },
    bio: { type: String, default: '' },
    city: { type: String, default: 'Bengaluru' },
    specializations: [{ type: String, trim: true }],
    languages: [{ type: String, trim: true }],
    yearsExperience: { type: Number, default: 5 },
    sessionFeeInr: { type: Number, default: 1800 },
    services: [serviceOfferingSchema],
    subscriptionTier: { type: String, default: 'starter', trim: true },
    gstNumber: { type: String, default: '' },
    avatarUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Therapist', therapistSchema);
