const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema(
  {
    therapist_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Therapist',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    sessionCount: { type: Number, required: true, enum: [3, 6, 12] },
    totalAmount: { type: Number, required: true, min: 0 },
    perSessionRate: { type: Number, required: true, min: 0 },
    validityDays: { type: Number, default: 90 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Package', packageSchema);
