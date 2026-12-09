const Therapist = require('../models/Therapist');
const Client = require('../models/Client');
const SubscriptionTierConfig = require('../models/SubscriptionTierConfig');

/**
 * Single source of truth for subscription tier feature gating and capacity limits.
 * No route, controller, or frontend component should inspect tier strings directly —
 * all access checks resolve through `canAccess(therapistId, featureKey)`.
 */

async function ensureDefaultTierConfigs() {
  const count = await SubscriptionTierConfig.countDocuments();
  if (count > 0) return;

  await SubscriptionTierConfig.insertMany([
    {
      tierKey: 'starter',
      displayName: 'Starter',
      tagline: 'For newly independent therapists launching their branded link',
      monthlyPriceInr: 0,
      platformFeePercent: 4,
      sortOrder: 1,
      caps: { activeClients: 8, monthlyInvoices: 25 },
      features: {
        basicProfile: true,
        clientCapUnlimited: false,
        soapNotes: false,
        dapNotes: false,
        advancedAnalytics: false,
        packagesBilling: true,
        waitlistAutoNotify: false,
        dynamicIntakeBuilder: false,
      },
    },
    {
      tierKey: 'growth',
      displayName: 'Growth',
      tagline: 'For steady private practices with structured notes & packages',
      monthlyPriceInr: 1499,
      platformFeePercent: 2,
      sortOrder: 2,
      caps: { activeClients: 40, monthlyInvoices: 150 },
      features: {
        basicProfile: true,
        clientCapUnlimited: false,
        soapNotes: true,
        dapNotes: true,
        advancedAnalytics: false,
        packagesBilling: true,
        waitlistAutoNotify: true,
        dynamicIntakeBuilder: false,
      },
    },
    {
      tierKey: 'practice',
      displayName: 'Practice',
      tagline: 'Full clinical suite with unlimited clients & revenue analytics',
      monthlyPriceInr: 2999,
      platformFeePercent: 1,
      sortOrder: 3,
      caps: { activeClients: -1, monthlyInvoices: -1 },
      features: {
        basicProfile: true,
        clientCapUnlimited: true,
        soapNotes: true,
        dapNotes: true,
        advancedAnalytics: true,
        packagesBilling: true,
        waitlistAutoNotify: true,
        dynamicIntakeBuilder: true,
      },
    },
  ]);
}

/**
 * Resolves the therapist's configured tier document from SubscriptionTierConfig.
 */
async function getConfigForTherapist(therapistId) {
  await ensureDefaultTierConfigs();

  const therapist = await Therapist.findById(therapistId).select('subscriptionTier');
  if (!therapist) {
    return { therapist: null, config: null };
  }

  let config = await SubscriptionTierConfig.findOne({ tierKey: therapist.subscriptionTier });
  if (!config) {
    config = await SubscriptionTierConfig.findOne().sort({ sortOrder: 1 });
  }

  return { therapist, config };
}

/**
 * Checks whether a therapist is entitled to use a given featureKey or capacity action.
 * Supported special capability key:
 *  - 'add_active_client': checks current active client count against config.caps.activeClients (-1 = unlimited)
 * All other keys resolve directly against `config.features[featureKey]`.
 */
async function canAccess(therapistId, featureKey) {
  const { therapist, config } = await getConfigForTherapist(therapistId);
  if (!therapist || !config) {
    return {
      allowed: false,
      reason: 'Therapist or tier configuration not found',
      featureKey,
      currentTier: null,
    };
  }

  if (featureKey === 'add_active_client') {
    const cap = config.caps?.activeClients ?? 0;
    if (cap === -1) {
      return {
        allowed: true,
        featureKey,
        currentTier: config.tierKey,
        tierName: config.displayName,
        cap: -1,
      };
    }

    const activeCount = await Client.countDocuments({
      therapist_id: therapistId,
      status: { $in: ['active', 'onboarding'] },
    });

    const allowed = activeCount < cap;
    return {
      allowed,
      featureKey,
      currentTier: config.tierKey,
      tierName: config.displayName,
      currentCount: activeCount,
      cap,
      reason: allowed
        ? null
        : `Active client limit reached (${activeCount}/${cap} on ${config.displayName} plan). Upgrade to add more clients.`,
    };
  }

  const featureMap = config.features?.toObject ? config.features.toObject() : config.features || {};
  const allowed = Boolean(featureMap[featureKey]);

  return {
    allowed,
    featureKey,
    currentTier: config.tierKey,
    tierName: config.displayName,
    reason: allowed
      ? null
      : `Feature "${featureKey}" requires an upgraded plan (currently on ${config.displayName}).`,
  };
}

/**
 * Returns full entitlement payload for frontend hydration via useEntitlement().
 */
async function getTherapistEntitlements(therapistId) {
  const { config } = await getConfigForTherapist(therapistId);
  if (!config) return null;

  const activeClientCount = await Client.countDocuments({
    therapist_id: therapistId,
    status: { $in: ['active', 'onboarding'] },
  });

  const allTiers = await SubscriptionTierConfig.find().sort({ sortOrder: 1 }).lean();

  return {
    tierKey: config.tierKey,
    displayName: config.displayName,
    monthlyPriceInr: config.monthlyPriceInr,
    platformFeePercent: config.platformFeePercent,
    caps: config.caps,
    usage: {
      activeClients: activeClientCount,
    },
    features: config.features,
    availableTiers: allTiers,
  };
}

module.exports = {
  ensureDefaultTierConfigs,
  getConfigForTherapist,
  canAccess,
  getTherapistEntitlements,
};
