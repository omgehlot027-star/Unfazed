import React from 'react';
import { Sparkles, Check } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import { useAuth } from '../../context/AuthContext';
import { usePractice } from '../../context/PracticeContext';
import { formatInr } from '../../utils/formatters';

export default function UpgradePromptModal() {
  const { upgradePrompt, setUpgradePrompt, switchTier, entitlements } = useAuth();
  const { notify } = usePractice();

  if (!upgradePrompt) return null;

  const tiers = entitlements?.availableTiers || [];

  async function handleSelectTier(tierKey, displayName) {
    await switchTier(tierKey);
    setUpgradePrompt(null);
    notify(`Upgraded active entitlement tier to ${displayName}!`);
  }

  return (
    <Modal
      isOpen={Boolean(upgradePrompt)}
      onClose={() => setUpgradePrompt(null)}
      title="Upgrade your practice plan"
      subtitle={upgradePrompt.message}
      size="lg"
    >
      <div className="stack-md">
        <div className="banner banner-sage">
          <div className="flex items-start gap-3">
            <Sparkles className="icon-md" style={{ marginTop: '2px' }} />
            <div className="text-xs" style={{ lineHeight: 1.55 }}>
              <strong>Flexible Membership:</strong> Choose a plan below to immediately unlock
              higher client capacity, structured clinical templates, and deeper insights.
            </div>
          </div>
        </div>

        <div className="grid grid-sm-3">
          {tiers.map((tier) => {
            const isCurrent = tier.tierKey === entitlements?.tierKey;
            return (
              <div
                key={tier.tierKey}
                className={`card p-4 flex flex-col justify-between gap-4 ${
                  isCurrent ? 'pricing-card is-featured' : 'pricing-card'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="card-title">{tier.displayName}</h4>
                    {isCurrent && <span className="badge badge-solid-sage">Current</span>}
                  </div>
                  <p className="tabular-num text-xl font-bold mt-2">
                    {tier.monthlyPriceInr === 0 ? 'Free' : `${formatInr(tier.monthlyPriceInr)}/mo`}
                  </p>
                  <p className="text-xs muted-text mt-1">{tier.tagline}</p>

                  <ul className="feature-list text-xs">
                    <li>
                      <Check className="icon-xs" style={{ color: 'var(--sage)' }} />
                      {tier.caps.activeClients === -1
                        ? 'Unlimited active clients'
                        : `Up to ${tier.caps.activeClients} active clients`}
                    </li>
                    <li>
                      <Check className="icon-xs" style={{ color: 'var(--sage)' }} />
                      {tier.features.soapNotes ? 'SOAP & DAP templates' : 'Freeform notes only'}
                    </li>
                    <li>
                      <Check className="icon-xs" style={{ color: 'var(--sage)' }} />
                      {tier.features.advancedAnalytics
                        ? 'Revenue & no-show analytics'
                        : 'Basic dashboard'}
                    </li>
                  </ul>
                </div>

                <Button
                  variant={isCurrent ? 'outline' : 'primary'}
                  size="sm"
                  fullWidth
                  disabled={isCurrent}
                  onClick={() => handleSelectTier(tier.tierKey, tier.displayName)}
                >
                  {isCurrent ? 'Active Plan' : `Switch to ${tier.displayName}`}
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
