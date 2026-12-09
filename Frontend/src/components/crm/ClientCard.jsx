import React, { useState } from 'react';
import { Mail, Phone, ShieldCheck, FileText, IndianRupee, Calendar } from 'lucide-react';
import { formatDateShort, formatDateTimeLabel, formatInr } from '../../utils/formatters';

export default function ClientCard({ client, sessions = [], payments = [], notes = [] }) {
  const [activeTab, setActiveTab] = useState('snapshot');

  if (!client) return null;

  return (
    <div className="card p-6 stack-md">
      <div className="divider-bottom flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="section-title" style={{ fontSize: '1.45rem' }}>
            {client.name}
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-xs muted-text mt-1">
            <span className="flex items-center gap-1">
              <Mail className="icon-xs" /> {client.email}
            </span>
            {client.phone && (
              <span className="flex items-center gap-1">
                <Phone className="icon-xs" /> {client.phone}
              </span>
            )}
          </div>
        </div>

        <div>
          {client.consent?.accepted ? (
            <span className="badge badge-sage">
              <ShieldCheck className="icon-xs" /> Consent: {formatDateShort(client.consent.timestamp)}
            </span>
          ) : (
            <span className="badge badge-clay">Awaiting Intake & Consent</span>
          )}
        </div>
      </div>

      {/* Aggregated stats */}
      <div className="grid grid-sm-3 grid-3">
        <div className="inset-panel" style={{ background: 'var(--surface)' }}>
          <p className="text-xs muted-text flex items-center gap-1">
            <Calendar className="icon-xs" style={{ color: 'var(--sage)' }} /> Sessions
          </p>
          <p className="tabular-num text-lg font-bold mt-1">{sessions.length}</p>
        </div>
        <div className="inset-panel" style={{ background: 'var(--surface)' }}>
          <p className="text-xs muted-text flex items-center gap-1">
            <IndianRupee className="icon-xs" style={{ color: 'var(--terracotta)' }} /> Paid
          </p>
          <p className="tabular-num text-lg font-bold mt-1">
            {formatInr(payments.reduce((acc, p) => acc + (p.amount || 0), 0))}
          </p>
        </div>
        <div className="inset-panel" style={{ background: 'var(--surface)' }}>
          <p className="text-xs muted-text flex items-center gap-1">
            <FileText className="icon-xs" style={{ color: 'var(--sage)' }} /> Notes
          </p>
          <p className="tabular-num text-lg font-bold mt-1">{notes.length}</p>
        </div>
      </div>

      {/* Interactive Profile Tabs */}
      <div className="preset-chips">
        {[
          { id: 'snapshot', label: 'Intake' },
          { id: 'sessions', label: `Sessions (${sessions.length})` },
          { id: 'payments', label: `Payments (${payments.length})` },
          { id: 'notes', label: `Notes (${notes.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`chip-btn ${activeTab === tab.id ? 'is-active' : ''}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'snapshot' && (
        <div className="inset-panel stack-sm">
          <p className="eyebrow muted-text">Intake Snapshot</p>
          {client.intake?.presentingConcern ? (
            <>
              <p className="text-sm">
                <strong>Presenting concern:</strong> {client.intake.presentingConcern}
              </p>
              {client.intake.goals && (
                <p className="text-sm muted-text">
                  <strong>Goals:</strong> {client.intake.goals}
                </p>
              )}
            </>
          ) : (
            <p className="text-sm muted-text">Client has not submitted the intake form yet.</p>
          )}
        </div>
      )}

      {activeTab === 'sessions' && (
        <div className="stack-sm">
          {sessions.length === 0 ? (
            <p className="text-sm muted-text inset-panel">No sessions recorded yet.</p>
          ) : (
            sessions.map((s) => (
              <div key={s._id} className="inset-panel flex items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-semibold">{s.serviceTitle}</p>
                  <p className="muted-text tabular-num">{formatDateTimeLabel(s.startTime)}</p>
                </div>
                <span className="badge badge-neutral" style={{ textTransform: 'capitalize' }}>
                  {s.status.replace('_', ' ')}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="stack-sm">
          {payments.length === 0 ? (
            <p className="text-sm muted-text inset-panel">No payments recorded yet.</p>
          ) : (
            payments.map((p) => (
              <div key={p._id} className="inset-panel flex items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-semibold tabular-num">{p.invoiceNumber}</p>
                  <p className="muted-text tabular-num">{formatDateShort(p.paidAt)}</p>
                </div>
                <span className="tabular-num font-bold" style={{ color: 'var(--sage)' }}>
                  {formatInr(p.amount)}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'notes' && (
        <div className="stack-sm">
          {notes.length === 0 ? (
            <p className="text-sm muted-text inset-panel">No clinical or shared notes yet.</p>
          ) : (
            notes.map((n) => (
              <div key={n._id} className="inset-panel stack-sm" style={{ gap: '0.35rem' }}>
                <div className="flex items-center justify-between text-xs">
                  <span className={`badge ${n.type === 'private' ? 'badge-clay' : 'badge-sage'}`}>
                    {n.type === 'private' ? 'Private' : 'Shared'}
                  </span>
                  <span className="muted-text tabular-num">{formatDateShort(n.createdAt)}</span>
                </div>
                <p className="text-sm font-semibold">{n.title}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
