const { canAccess } = require('../services/entitlementService');

/**
 * Express middleware factory that gates a route via the centralized Entitlement Service.
 * Never checks tier strings directly.
 */
function requireEntitlement(featureKey) {
  return async (req, res, next) => {
    try {
      const therapistId = req.therapistId || req.therapist?._id;
      if (!therapistId) {
        return res.status(401).json({ message: 'Authentication required' });
      }

      const result = await canAccess(therapistId, featureKey);
      if (!result.allowed) {
        return res.status(403).json({
          code: 'ENTITLEMENT_REQUIRED',
          message: result.reason,
          featureKey,
          currentTier: result.currentTier,
          tierName: result.tierName,
          cap: result.cap,
          currentCount: result.currentCount,
        });
      }

      req.entitlement = result;
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = { requireEntitlement };
