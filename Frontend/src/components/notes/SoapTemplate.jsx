import React from 'react';

export default function SoapTemplate({ format = 'soap', fields, onChange }) {
  const sections =
    format === 'dap'
      ? [
          { key: 'data', label: 'D — Data (Observations & Client Report)' },
          { key: 'assessment', label: 'A — Assessment (Clinical Formulation)' },
          { key: 'plan', label: 'P — Plan (Homework & Next Session)' },
        ]
      : [
          { key: 'subjective', label: 'S — Subjective (Client’s Own Words)' },
          { key: 'objective', label: 'O — Objective (Affect, Posture, Cadence)' },
          { key: 'assessment', label: 'A — Assessment (Clinical Patterns)' },
          { key: 'plan', label: 'P — Plan (Interventions & Next Steps)' },
        ];

  return (
    <div className="grid grid-sm-2">
      {sections.map((sec) => (
        <div key={sec.key} className="field-group">
          <label className="field-label" style={{ color: 'var(--sage-deep)' }}>
            {sec.label}
          </label>
          <textarea
            rows={3}
            value={fields?.[sec.key] || ''}
            onChange={(e) => onChange({ ...fields, [sec.key]: e.target.value })}
            placeholder={`Enter ${sec.key} notes…`}
            className="textarea"
          />
        </div>
      ))}
    </div>
  );
}
