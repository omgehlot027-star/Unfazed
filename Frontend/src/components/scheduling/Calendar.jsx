import React from 'react';
import { addDays, format, isSameDay } from 'date-fns';

export default function Calendar({ selectedDate, onSelectDate }) {
  const days = Array.from({ length: 10 }, (_, idx) => addDays(new Date(), idx));

  return (
    <div className="stack-sm">
      <div className="flex items-center justify-between">
        <p className="eyebrow muted-text">Choose a Day</p>
        <span className="text-xs muted-text">Next 10 days</span>
      </div>

      <div className="calendar-grid">
        {days.map((day) => {
          const isSelected = isSameDay(day, selectedDate);
          const isSunday = day.getDay() === 0;
          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onSelectDate(day)}
              className={`calendar-day-btn ${isSelected ? 'is-selected' : ''} ${
                !isSelected && isSunday ? 'is-off' : ''
              }`}
            >
              <span
                className="text-xs"
                style={{ display: 'block', fontSize: '0.65rem', textTransform: 'uppercase', opacity: 0.8 }}
              >
                {format(day, 'EEE')}
              </span>
              <span
                className="tabular-num"
                style={{ display: 'block', fontSize: '1.15rem', fontWeight: 700, marginTop: '2px' }}
              >
                {format(day, 'd')}
              </span>
              <span style={{ display: 'block', fontSize: '0.65rem', opacity: 0.78 }}>
                {format(day, 'MMM')}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
