import React from 'react';
import { Globe, Clock, BellRing } from 'lucide-react';
import { formatSlotInTimezone } from '../../utils/formatters';
import Button from '../common/Button';

const TIMEZONES = [
  { value: 'Asia/Kolkata', label: 'India (IST)' },
  { value: 'Europe/London', label: 'London (GMT/BST)' },
  { value: 'America/New_York', label: 'New York (EST)' },
  { value: 'Asia/Dubai', label: 'Dubai (GST)' },
  { value: 'Asia/Singapore', label: 'Singapore (SGT)' },
];

export default function SlotPicker({
  slots,
  selectedSlot,
  onSelectSlot,
  timezone,
  onTimezoneChange,
  onJoinWaitlist,
}) {
  return (
    <div className="stack-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="eyebrow muted-text flex items-center gap-1">
          <Clock className="icon-xs" style={{ color: 'var(--sage)' }} /> Open Slots
        </p>

        <div className="badge badge-neutral" style={{ padding: '0.32rem 0.72rem' }}>
          <Globe className="icon-xs" style={{ color: 'var(--terracotta)' }} />
          <select
            aria-label="Client timezone"
            value={timezone}
            onChange={(e) => onTimezoneChange(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontWeight: 600,
              color: 'var(--ink)',
              cursor: 'pointer',
            }}
          >
            {TIMEZONES.map((tz) => (
              <option key={tz.value} value={tz.value}>
                {tz.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {slots.length === 0 ? (
        <div
          className="inset-panel text-center stack-sm"
          style={{ borderStyle: 'dashed', padding: '1.5rem' }}
        >
          <p className="text-sm muted-text">
            No open slots on this date (rest day or fully booked).
          </p>
          {onJoinWaitlist && (
            <div>
              <Button variant="outline" size="sm" onClick={onJoinWaitlist}>
                <BellRing className="icon-xs" style={{ color: 'var(--terracotta)' }} />
                Join Waitlist for This Day
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="slot-grid">
          {slots.map((slot) => {
            const active = selectedSlot?.startIso === slot.startIso;
            return (
              <button
                key={slot.startIso}
                type="button"
                onClick={() => onSelectSlot(slot)}
                className={`slot-btn tabular-num ${active ? 'is-active' : ''}`}
              >
                {formatSlotInTimezone(slot.startIso, timezone)}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
