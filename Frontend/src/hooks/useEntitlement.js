import { useAuth } from '../context/AuthContext';

/**
 * Centralized frontend entitlement hook (Module 7).
 * Reads capability flags and capacity limits from server/config-hydrated `entitlements`,
 * never checking subscription tier names directly in UI components.
 */
export function useEntitlement() {
  const { entitlements, setUpgradePrompt, switchTier } = useAuth();

  function canAccess(featureKey) {
    if (!entitlements) return false;

    if (featureKey === 'add_active_client') {
      const cap = entitlements.caps?.activeClients ?? 0;
      if (cap === -1) return true;
      const current = entitlements.usage?.activeClients ?? 0;
      return current < cap;
    }

    return Boolean(entitlements.features?.[featureKey]);
  }

  function promptUpgrade(featureKey, customMessage) {
    setUpgradePrompt({
      featureKey,
      message:
        customMessage ||
        `Unlock "${featureKey}" by upgrading from ${entitlements?.displayName || 'your current plan'}.`,
      currentTierKey: entitlements?.tierKey,
      availableTiers: entitlements?.availableTiers || [],
    });
  }

  return {
    entitlements,
    canAccess,
    promptUpgrade,
    switchTier,
  };
}
