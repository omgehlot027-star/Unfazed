import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, IndianRupee, Bell, ArrowRight, Sparkles, Send } from 'lucide-react';
import TherapistTabs from '../../components/common/TherapistTabs';
import StatCard from '../../components/analytics/StatCard';
import ChatWindow from '../../components/chat/ChatWindow';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useEntitlement } from '../../hooks/useEntitlement';
import { usePractice } from '../../context/PracticeContext';
import { formatDateTimeLabel, formatInr } from '../../utils/formatters';

export default function Dashboard() {
  const { therapist } = useAuth();
  const { entitlements, promptUpgrade } = useEntitlement();
  const {
    clients,
    sessions,
    payments,
    notifications,
    pushEvent,
    updateSessionStatus,
    notify,
  } = usePractice();

  const cap = entitlements?.caps?.activeClients ?? 8;
  const activeCount = clients.filter((c) => c.status !== 'archived').length;
  const totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);

  function handleSimulateReminder() {
    const nextSession = sessions.find((s) => s.status === 'scheduled') || sessions[0];
    pushEvent(
      'REMINDER_24H',
      'WhatsApp & Email Reminder',
      `Sent 24hr reminder for ${nextSession?.client_id?.name || 'Rohan Kulkarni'} (${nextSession?.serviceTitle || 'Therapy Session'}).`
    );
    notify('24hr WhatsApp & Email reminder sent.');
  }

  return (
    <div>
      <TherapistTabs />

      <div className="container page-section stack-lg">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Clinician Workspace</p>
            <h1 className="page-title">Good afternoon, {therapist?.name}</h1>
          </div>

          <button
            type="button"
            onClick={() =>
              promptUpgrade(
                'advancedAnalytics',
                'Compare Unfazed membership plans and included clinical capabilities.'
              )
            }
            className="badge badge-clay"
            style={{ padding: '0.52rem 1rem', cursor: 'pointer', fontSize: '0.78rem' }}
          >
            <Sparkles className="icon-xs" /> Manage Plan ({entitlements?.displayName})
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-3">
          <StatCard
            label="Active Clients"
            value={cap === -1 ? `${activeCount} / ∞` : `${activeCount} / ${cap}`}
            hint={`Included in your ${entitlements?.displayName} plan`}
            icon={Users}
          />
          <StatCard
            label="Upcoming Sessions"
            value={sessions.filter((s) => s.status === 'scheduled').length}
            hint="Calendar slots protected from overlap"
            icon={Calendar}
            accent="terracotta"
          />
          <StatCard
            label="Total Collections"
            value={formatInr(totalPaid)}
            hint={`${entitlements?.platformFeePercent ?? 2}% platform fee on current plan`}
            icon={IndianRupee}
          />
        </div>

        <div className="grid grid-12">
          {/* Left: Upcoming sessions + Event Notification Log */}
          <div className="col-span-7 stack-lg">
            <section className="card p-6 stack-md">
              <div className="flex items-center justify-between gap-2">
                <h2 className="card-title">Upcoming & Recent Sessions</h2>
                <Link
                  to="/dashboard/schedule"
                  className="text-xs font-bold flex items-center gap-1"
                  style={{ color: 'var(--sage)' }}
                >
                  Manage schedule <ArrowRight className="icon-xs" />
                </Link>
              </div>

              <div className="stack-sm">
                {sessions.slice(0, 5).map((s) => (
                  <div
                    key={s._id}
                    className="inset-panel flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-sm">{s.client_id?.name}</p>
                      <p className="text-xs muted-text">
                        {s.serviceTitle} • {s.durationMin} min
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="tabular-num text-xs font-semibold">
                          {formatDateTimeLabel(s.startTime)}
                        </p>
                        <span
                          className={`badge mt-1 ${
                            s.status === 'scheduled' ? 'badge-sage' : 'badge-neutral'
                          }`}
                          style={{ fontSize: '0.66rem', textTransform: 'capitalize' }}
                        >
                          {s.status.replace('_', ' ')}
                        </span>
                      </div>
                      {s.status === 'scheduled' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateSessionStatus(s._id, 'completed')}
                        >
                          Complete
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="card p-6 stack-md">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Bell className="icon-sm" style={{ color: 'var(--terracotta)' }} />
                  <h2 className="card-title">Automated Reminders & Activity</h2>
                </div>
                <Button variant="outline" size="sm" onClick={handleSimulateReminder}>
                  <Send className="icon-xs" /> Send 24hr Reminder
                </Button>
              </div>

              <div className="stack-sm">
                {notifications.slice(0, 5).map((ev) => (
                  <div
                    key={ev.id}
                    className="inset-panel flex items-start justify-between gap-3 text-xs"
                    style={{ background: 'var(--surface)' }}
                  >
                    <div>
                      <span className="badge badge-neutral tabular-num" style={{ fontSize: '0.65rem' }}>
                        {ev.type}
                      </span>
                      <p className="mt-2 font-medium">{ev.text}</p>
                      <p className="muted-text mt-1">{ev.channel}</p>
                    </div>
                    <span className="muted-text" style={{ whiteSpace: 'nowrap' }}>
                      {ev.time}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right: Therapist-side real-time chat */}
          <div className="col-span-5">
            <ChatWindow
              roomId="dr-sharma-cli_1"
              currentRole="therapist"
              currentName={therapist?.name || 'Dr. Ananya Sharma'}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
