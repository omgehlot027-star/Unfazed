const mongoose = require('mongoose');

/**
 * Config-driven subscription tier definition.
 * Monetary values, caps, and feature flags live exclusively in MongoDB config,
 * never hardcoded across routes or UI components.
 */
const subscriptionTierConfigSchema = new mongoose.Schema(
  {
    tierKey: { type: String, required: true, unique: true, lowercase: true, trim: true },
    displayName: { type: String, required: true },
    tagline: { type: String, default: '' },
    monthlyPriceInr: { type: Number, required: true, min: 0 },
    platformFeePercent: { type: Number, required: true, default: 2 },
    sortOrder: { type: Number, default: 0 },
    caps: {
      activeClients: { type: Number, default: 10 }, // -1 indicates unlimited
      monthlyInvoices: { type: Number, default: 25 },
    },
    features: {
      basicProfile: { type: Boolean, default: true },
      clientCapUnlimited: { type: Boolean, default: false },
      soapNotes: { type: Boolean, default: false },
      dapNotes: { type: Boolean, default: false },
      advancedAnalytics: { type: Boolean, default: false },
      packagesBilling: { type: Boolean, default: false },
      waitlistAutoNotify: { type: Boolean, default: false },
      dynamicIntakeBuilder: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SubscriptionTierConfig', subscriptionTierConfigSchema);
