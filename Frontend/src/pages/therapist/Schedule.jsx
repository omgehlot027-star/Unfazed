import React, { useMemo } from 'react';
import { Clock, Save } from 'lucide-react';
import TherapistTabs from '../../components/common/TherapistTabs';
import Button from '../../components/common/Button';
import { usePractice } from '../../context/PracticeContext';
import { formatDateTimeLabel } from '../../utils/formatters';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function Schedule() {
  const {
    weeklyAvailability,
    setWeeklyAvailability,
    bufferMinutes,
    setBufferMinutes,
    defaultDuration,
    setDefaultDuration,
    sessions,
    updateSessionStatus,
    notify,
  } = usePractice();

  function toggleDay(dayIdx) {
    setWeeklyAvailability((prev) =>
      prev.map((d) => (d.dayOfWeek === dayIdx ? { ...d, enabled: !d.enabled } : d))
    );
  }

  function updateTime(dayIdx, field, val) {
    setWeeklyAvailability((prev) =>
      prev.map((d) => (d.dayOfWeek === dayIdx ? { ...d, [field]: val } : d))
    );
  }

  const weeklyCapacitySlots = useMemo(() => {
    return weeklyAvailability.reduce((sum, d) => {
      if (!d.enabled) return sum;
      const [sh, sm] = d.startTime.split(':').map(Number);
      const [eh, em] = d.endTime.split(':').map(Number);
      const mins = Math.max(0, eh * 60 + em - (sh * 60 + sm));
      const unit = defaultDuration + bufferMinutes;
      return sum + Math.floor(mins / Math.max(15, unit));
    }, 0);
  }, [weeklyAvailability, defaultDuration, bufferMinutes]);

  return (
    <div>
      <TherapistTabs />

      <div className="container page-section stack-lg">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Scheduling System</p>
            <h1 className="page-title">Weekly Hours & Buffer Rules</h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="badge badge-sage tabular-num">
              {weeklyCapacitySlots} bookable slots / week
            </span>
            <Button
              onClick={() => notify('Weekly availability template & decompression buffers saved!')}
            >
              <Save className="icon-sm" /> Save Availability
            </Button>
          </div>
        </div>

        <div className="grid grid-12 items-start">
          <div className="col-span-7 card p-6 stack-md">
            <div className="grid grid-sm-2 divider-bottom">
              <div className="field-group">
                <label className="field-label" htmlFor="sched-len">
                  Default Session Length
                </label>
                <select
                  id="sched-len"
                  value={defaultDuration}
                  onChange={(e) => setDefaultDuration(Number(e.target.value))}
                  className="select input-warm"
                >
                  {[30, 45, 60, 90].map((m) => (
                    <option key={m} value={m}>
                      {m} minutes
                    </option>
                  ))}
                </select>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="sched-buf">
                  Decompression Buffer
                </label>
                <select
                  id="sched-buf"
                  value={bufferMinutes}
                  onChange={(e) => setBufferMinutes(Number(e.target.value))}
                  className="select input-warm"
                >
                  {[0, 10, 15, 20, 30].map((m) => (
                    <option key={m} value={m}>
                      {m} min between sessions
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="stack-sm">
              {weeklyAvailability.map((day) => (
                <div
                  key={day.dayOfWeek}
                  className="inset-panel flex flex-wrap items-center justify-between gap-3"
                >
                  <label
                    className="flex items-center gap-2 text-sm font-semibold"
                    style={{ width: '8.5rem', cursor: 'pointer' }}
                  >
                    <input
                      type="checkbox"
                      checked={day.enabled}
                      onChange={() => toggleDay(day.dayOfWeek)}
                      style={{ accentColor: 'var(--sage)' }}
                    />
                    {DAYS[day.dayOfWeek]}
                  </label>

                  {day.enabled ? (
                    <div className="flex items-center gap-2 tabular-num text-xs">
                      <input
                        type="time"
                        value={day.startTime}
                        onChange={(e) => updateTime(day.dayOfWeek, 'startTime', e.target.value)}
                        className="input"
                        style={{ width: 'auto', padding: '0.35rem 0.55rem' }}
                      />
                      <span className="muted-text">to</span>
                      <input
                        type="time"
                        value={day.endTime}
                        onChange={(e) => updateTime(day.dayOfWeek, 'endTime', e.target.value)}
                        className="input"
                        style={{ width: 'auto', padding: '0.35rem 0.55rem' }}
                      />
                    </div>
                  ) : (
                    <span className="text-xs muted-text">Rest day (Sunday off)</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="col-span-5 card p-6 stack-md">
            <div className="flex items-center gap-2">
              <Clock className="icon-sm" style={{ color: 'var(--terracotta)' }} />
              <h2 className="card-title">Session Status Log</h2>
            </div>

            <div className="stack-sm">
              {sessions.map((s) => (
                <div key={s._id} className="inset-panel stack-sm" style={{ background: 'var(--surface)' }}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm">{s.client_id?.name}</p>
                      <p className="tabular-num text-xs muted-text">
                        {formatDateTimeLabel(s.startTime)}
                      </p>
                    </div>
                    <span
                      className={`badge ${s.status === 'scheduled' ? 'badge-sage' : 'badge-neutral'}`}
                      style={{ textTransform: 'capitalize' }}
                    >
                      {s.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="preset-chips">
                    {['completed', 'no_show', 'cancelled'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateSessionStatus(s._id, st)}
                        className={`chip-btn ${s.status === st ? 'is-active' : ''}`}
                        style={{ textTransform: 'capitalize', fontSize: '0.7rem' }}
                      >
                        Mark {st.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
