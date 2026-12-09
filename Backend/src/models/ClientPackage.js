const mongoose = require('mongoose');

const clientPackageSchema = new mongoose.Schema(
  {
    client_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: true,
      index: true,
    },
    therapist_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Therapist',
      required: true,
    },
    package_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Package',
      required: true,
    },
    payment_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    totalSessions: { type: Number, required: true },
    remainingSessions: { type: Number, required: true, min: 0 },
    expiresAt: { type: Date, required: true },
    status: {
      type: String,
      enum: ['active', 'exhausted', 'expired'],
      default: 'active',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ClientPackage', clientPackageSchema);
