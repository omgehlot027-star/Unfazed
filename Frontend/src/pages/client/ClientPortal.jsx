import React, { useEffect, useState } from 'react';
import { ShieldCheck, Video, BookOpen, CheckCircle2, Lock, Smile } from 'lucide-react';
import { DEMO_THERAPIST } from '../../utils/demoData';
import { formatDateTimeLabel, formatDateShort } from '../../utils/formatters';
import ChatWindow from '../../components/chat/ChatWindow';
import Button from '../../components/common/Button';
import axiosInstance from '../../api/axiosInstance';
import { usePractice } from '../../context/PracticeContext';

export default function ClientPortal() {
  const {
    clients,
    sessions,
    notes,
    saveIntakeAndConsent,
    pushEvent,
    notify,
  } = usePractice();

  const [selectedClientId, setSelectedClientId] = useState(clients[0]?._id || 'cli_1');
  const client = clients.find((c) => c._id === selectedClientId) || clients[0];

  const upcoming =
    sessions.find((s) => s.client_id?._id === client?._id && s.status === 'scheduled') ||
    sessions.find((s) => s.status === 'scheduled') ||
    sessions[0];

  // Strictly shared notes ONLY — mirrors the backend serializer rule
  const sharedNotes = notes.filter(
    (n) => n.type === 'shared' && (!n.client_id?._id || n.client_id._id === client?._id)
  );

  const [intake, setIntake] = useState({
    age: client?.intake?.age || '',
    city: client?.intake?.city || 'Mumbai',
    presentingConcern: client?.intake?.presentingConcern || '',
    goals: client?.intake?.goals || '',
  });
  const [consentAccepted, setConsentAccepted] = useState(Boolean(client?.consent?.accepted));
  const [moodScore, setMoodScore] = useState(6);

  useEffect(() => {
    setIntake({
      age: client?.intake?.age || '',
      city: client?.intake?.city || '',
      presentingConcern: client?.intake?.presentingConcern || '',
      goals: client?.intake?.goals || '',
    });
    setConsentAccepted(Boolean(client?.consent?.accepted));
  }, [client?._id]);

  async function handleSaveIntake(e) {
    e.preventDefault();
    if (!consentAccepted || !client) return;

    try {
      await axiosInstance.post('/clients/intake', {
        therapistId: DEMO_THERAPIST._id,
        name: client.name,
        email: client.email,
        intake,
        consentAccepted: true,
      });
    } catch {
      // sandbox mode local audit
    }

    saveIntakeAndConsent(client._id, intake, true);
  }

  function handleCheckIn() {
    pushEvent(
      'PRE_SESSION_CHECKIN',
      'Client Portal',
      `${client?.name} logged pre-session calm readiness: ${moodScore}/10.`
    );
    notify(`Shared calm check-in (${moodScore}/10) with ${DEMO_THERAPIST.name}.`);
  }

  const moodLabel =
    moodScore <= 3
      ? 'Feeling overwhelmed'
      : moodScore <= 6
        ? 'Steady, carrying a bit'
        : moodScore <= 8
          ? 'Grounded & present'
          : 'Very calm & clear';

  return (
    <div className="container page-section stack-lg">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Client Portal</p>
          <h1 className="page-title">Welcome, {client?.name?.split(' ')[0]}</h1>
          <p className="text-sm muted-text mt-1">
            Your calm space with {DEMO_THERAPIST.name} • {DEMO_THERAPIST.city}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="badge badge-neutral" style={{ padding: '0.4rem 0.75rem' }}>
            <span className="muted-text">Account:</span>
            <select
              aria-label="Select client profile"
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              style={{
                border: 'none',
                background: 'transparent',
                fontWeight: 700,
                color: 'var(--ink)',
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              {clients.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {upcoming && (
            <div className="card flex items-center gap-4" style={{ padding: '0.7rem 1rem' }}>
              <div>
                <p className="eyebrow muted-text">Next Session</p>
                <p className="tabular-num text-xs font-bold">
                  {formatDateTimeLabel(upcoming.startTime)}
                </p>
              </div>
              <a
                href={upcoming.meetingLink || '#'}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary btn-sm"
              >
                <Video className="icon-xs" /> Join Room
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Pre-session Check-in Bar */}
      <div className="card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="icon-box icon-box-sage">
            <Smile className="icon-md" />
          </span>
          <div>
            <p className="text-sm font-bold">
              Pre-Session Grounding Check-in:{' '}
              <span className="tabular-num" style={{ color: 'var(--sage)' }}>
                {moodScore}/10
              </span>{' '}
              — <span className="muted-text" style={{ fontWeight: 500 }}>{moodLabel}</span>
            </p>
            <p className="text-xs muted-text">
              Optional check-in so Dr. Sharma knows how you are arriving today.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3" style={{ minWidth: '17rem', flex: '0 1 22rem' }}>
          <input
            type="range"
            min="1"
            max="10"
            value={moodScore}
            onChange={(e) => setMoodScore(Number(e.target.value))}
            className="range-slider"
            aria-label="Calm check-in score"
          />
          <Button variant="outline" size="sm" onClick={handleCheckIn}>
            Send Check-in
          </Button>
        </div>
      </div>

      <div className="grid grid-12">
        {/* Left: Shared Notes + Intake/Consent */}
        <div className="col-span-7 stack-lg">
          <section className="card p-6 stack-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="icon-md" style={{ color: 'var(--sage)' }} />
                <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
                  Shared Session Takeaways
                </h2>
              </div>
              <span className="badge badge-neutral">
                <Lock className="icon-xs" style={{ color: 'var(--terracotta)' }} />
                Only takeaways shared by your therapist appear here
              </span>
            </div>

            {sharedNotes.length === 0 ? (
              <div className="inset-panel text-sm muted-text">
                No shared takeaways yet for {client?.name}. Create a Shared Note in Therapist Hub →
                Clinical Notes to see it appear here live!
              </div>
            ) : (
              <div className="stack-sm">
                {sharedNotes.map((note) => (
                  <div key={note._id} className="tactile-card p-5 stack-sm">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="card-title">{note.title}</h3>
                      <span className="tabular-num text-xs muted-text">
                        {formatDateShort(note.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm soft-text" style={{ lineHeight: 1.6 }}>
                      {note.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card p-6 stack-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
                  Intake & Digital Consent
                </h2>
                <p className="text-xs muted-text mt-1">
                  Required once before session one • Timestamped audit trail
                </p>
              </div>
              {client?.consent?.accepted && (
                <span className="badge badge-sage">
                  <ShieldCheck className="icon-xs" /> Signed {formatDateShort(client.consent.timestamp)}
                </span>
              )}
            </div>

            <form onSubmit={handleSaveIntake} className="stack-sm">
              <div className="grid grid-sm-2">
                <div className="field-group">
                  <label className="field-label" htmlFor="in-age">
                    Age
                  </label>
                  <input
                    id="in-age"
                    type="number"
                    value={intake.age}
                    onChange={(e) => setIntake({ ...intake, age: e.target.value })}
                    className="input input-warm"
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="in-city">
                    City
                  </label>
                  <input
                    id="in-city"
                    value={intake.city}
                    onChange={(e) => setIntake({ ...intake, city: e.target.value })}
                    className="input input-warm"
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="in-concern">
                  Presenting Concern
                </label>
                <textarea
                  id="in-concern"
                  rows={2}
                  value={intake.presentingConcern}
                  onChange={(e) => setIntake({ ...intake, presentingConcern: e.target.value })}
                  className="textarea"
                  style={{ background: 'var(--paper)' }}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="in-goals">
                  Therapy Goals
                </label>
                <textarea
                  id="in-goals"
                  rows={2}
                  value={intake.goals}
                  onChange={(e) => setIntake({ ...intake, goals: e.target.value })}
                  className="textarea"
                  style={{ background: 'var(--paper)' }}
                />
              </div>

              <label
                className="inset-panel flex items-start gap-3"
                style={{ cursor: 'pointer', fontSize: '0.78rem', lineHeight: 1.55 }}
              >
                <input
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  required
                  style={{ marginTop: '3px', accentColor: 'var(--sage)' }}
                />
                <span className="soft-text">
                  I consent to psychological counselling with {DEMO_THERAPIST.name}, understand
                  confidentiality boundaries under Indian clinical guidelines & DPDP norms, and
                  acknowledge that this checkbox records an auditable timestamp.
                </span>
              </label>

              <div>
                <Button type="submit" variant="primary">
                  <CheckCircle2 className="icon-sm" /> Save Intake & Record Consent
                </Button>
              </div>
            </form>
          </section>
        </div>

        {/* Right: Real-time Chat */}
        <div className="col-span-5">
          <ChatWindow
            roomId="dr-sharma-cli_1"
            currentRole="client"
            currentName={client?.name || 'Rohan Kulkarni'}
          />
        </div>
      </div>
    </div>
  );
}
