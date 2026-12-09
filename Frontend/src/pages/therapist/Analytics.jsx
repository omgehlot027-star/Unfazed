import React, { useMemo, useState } from 'react';
import { IndianRupee, Users, Activity, Lock, Sparkles, Check, X } from 'lucide-react';
import TherapistTabs from '../../components/common/TherapistTabs';
import StatCard from '../../components/analytics/StatCard';
import RevenueChart from '../../components/analytics/RevenueChart';
import Button from '../../components/common/Button';
import { DEMO_ANALYTICS } from '../../utils/demoData';
import { formatInr } from '../../utils/formatters';
import { useEntitlement } from '../../hooks/useEntitlement';
import { usePractice } from '../../context/PracticeContext';

export default function Analytics() {
  const { canAccess, promptUpgrade, entitlements } = useEntitlement();
  const { clients, sessions, payments } = usePractice();
  const allowed = canAccess('advancedAnalytics');

  const [chartMode, setChartMode] = useState('area');
  const [monthsRange, setMonthsRange] = useState(6);

  const liveMetrics = useMemo(() => {
    const totalAddedPayments = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const totalSessionsCount = sessions.length;
    const noShows = sessions.filter((s) => s.status === 'no_show').length;
    const noShowPct =
      totalSessionsCount > 0 ? ((noShows / totalSessionsCount) * 100).toFixed(1) : '0.0';

    const trend = DEMO_ANALYTICS.revenueTrend.slice(-monthsRange).map((pt, idx, arr) => {
      if (idx === arr.length - 1) {
        return {
          ...pt,
          grossInr: pt.grossInr + Math.max(0, totalAddedPayments - 6400),
          netInr: pt.netInr + Math.max(0, totalAddedPayments - 6400),
        };
      }
      return pt;
    });

    return {
      grossTotal: DEMO_ANALYTICS.summary.totalRevenueInr + Math.max(0, totalAddedPayments - 6400),
      activeClients: clients.length + 10,
      completed: DEMO_ANALYTICS.summary.completedSessions + sessions.filter((s) => s.status === 'completed').length,
      noShowRate: noShows > 0 ? noShowPct : DEMO_ANALYTICS.summary.noShowRate,
      trend,
    };
  }, [clients.length, sessions, payments, monthsRange]);

  const featureKeys = [
    { key: 'basicProfile', label: 'Branded Profile Link (/:slug)' },
    { key: 'packagesBilling', label: 'Session Packages & GST PDFs' },
    { key: 'soapNotes', label: 'Structured SOAP Clinical Templates' },
    { key: 'dapNotes', label: 'Structured DAP Clinical Templates' },
    { key: 'waitlistAutoNotify', label: 'Waitlist Auto-Notify Stub' },
    { key: 'advancedAnalytics', label: 'MongoDB Aggregation Analytics' },
  ];

  return (
    <div>
      <TherapistTabs />

      <div className="container page-section stack-lg">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Practice Insights</p>
            <h1 className="page-title">Earnings, Attendance & Growth</h1>
          </div>

          {allowed && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="preset-chips">
                {[3, 6].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMonthsRange(m)}
                    className={`chip-btn ${monthsRange === m ? 'is-active' : ''}`}
                  >
                    Last {m} Months
                  </button>
                ))}
              </div>
              <div className="preset-chips">
                {[
                  { id: 'area', label: 'Area' },
                  { id: 'bar', label: 'Bar' },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setChartMode(mode.id)}
                    className={`chip-btn ${chartMode === mode.id ? 'is-clay' : ''}`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {!allowed ? (
          <div className="gated-wrapper">
            <div className="gated-blur stack-lg">
              <div className="grid grid-3">
                <StatCard label="Total Revenue" value={formatInr(74200)} icon={IndianRupee} />
                <StatCard label="Active Clients" value="14" icon={Users} />
                <StatCard label="No-Show Rate" value="4.3%" icon={Activity} accent="terracotta" />
              </div>
              <RevenueChart data={DEMO_ANALYTICS.revenueTrend} />
            </div>

            <div className="gated-overlay">
              <div className="card gated-card stack-md">
                <span
                  className="icon-box icon-box-clay"
                  style={{ width: '3rem', height: '3rem', margin: '0 auto' }}
                >
                  <Lock className="icon-md" />
                </span>
                <h2 className="section-title" style={{ fontSize: '1.5rem' }}>
                  Included in the Practice Plan
                </h2>
                <p className="text-sm muted-text" style={{ lineHeight: 1.6 }}>
                  Your current <strong>{entitlements?.displayName}</strong> plan includes core
                  scheduling and billing. Switch to the <strong>Practice</strong> plan to view
                  monthly revenue trends and attendance insights.
                </p>
                <div>
                  <Button
                    variant="terracotta"
                    onClick={() =>
                      promptUpgrade(
                        'advancedAnalytics',
                        'Unlock monthly revenue trends and attendance insights on the Practice plan.'
                      )
                    }
                  >
                    <Sparkles className="icon-sm" /> Unlock Insights
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="stack-lg">
            <div className="grid grid-3">
              <StatCard
                label="Monthly Gross Revenue"
                value={formatInr(liveMetrics.grossTotal)}
                hint="Aggregated from paid Razorpay orders"
                icon={IndianRupee}
              />
              <StatCard
                label="Active Clients"
                value={liveMetrics.activeClients}
                hint={`${liveMetrics.completed} completed sessions`}
                icon={Users}
              />
              <StatCard
                label="No-Show Rate"
                value={`${liveMetrics.noShowRate}%`}
                hint="Updates live when sessions are marked"
                icon={Activity}
                accent="terracotta"
              />
            </div>

            <RevenueChart data={liveMetrics.trend} chartMode={chartMode} />
          </div>
        )}

        {/* Plan Features Overview */}
        <section className="card p-6 stack-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="eyebrow">Included Features</p>
              <h2 className="card-title mt-1">
                Your {entitlements?.displayName} Plan at a glance
              </h2>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => promptUpgrade('advancedAnalytics', 'Compare all plans and included features.')}
            >
              Switch Plan
            </Button>
          </div>

          <div className="grid grid-3">
            {featureKeys.map((item) => {
              const ok = canAccess(item.key);
              return (
                <div
                  key={item.key}
                  className="inset-panel flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-bold">{item.label}</p>
                    <p className="text-xs muted-text">
                      {ok ? 'Ready to use' : 'Available on higher plan'}
                    </p>
                  </div>
                  <span className={`badge ${ok ? 'badge-sage' : 'badge-clay'}`}>
                    {ok ? <Check className="icon-xs" /> : <X className="icon-xs" />}
                    {ok ? 'Included' : 'Locked'}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
