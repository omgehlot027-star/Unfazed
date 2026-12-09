import React, { useState } from 'react';
import { HeartHandshake } from 'lucide-react';

const FOCUS_NOTES = {
  'Burnout & Work Anxiety':
    'Practical nervous-system pacing and values-aligned boundaries for high-pressure careers.',
  'Relational Patterns':
    'Exploring attachment habits, family expectations, and assertive communication without guilt.',
  'Grief & Transitions':
    'Creating steady space for bereavement, relocation, or major life pivots at your own rhythm.',
  Perfectionism:
    'Moving beyond harsh inner critics through Acceptance & Commitment Therapy (ACT) and somatic grounding.',
};

export default function About({ therapist }) {
  const specs = therapist?.specializations || [];
  const [selectedSpec, setSelectedSpec] = useState(specs[0] || '');

  return (
    <section className="card p-6 stack-md">
      <div className="flex items-center gap-2" style={{ color: 'var(--sage)' }}>
        <HeartHandshake className="icon-md" />
        <h2 className="section-title">How We Work Together</h2>
      </div>

      <p className="soft-text text-base" style={{ lineHeight: 1.68, maxWidth: '48rem' }}>
        {therapist?.bio}
      </p>

      <div className="stack-sm">
        <p className="eyebrow muted-text">Areas of Focus (Click to explore approach)</p>
        <div className="preset-chips">
          {specs.map((spec) => (
            <button
              key={spec}
              type="button"
              onClick={() => setSelectedSpec(spec)}
              className={`chip-btn ${selectedSpec === spec ? 'is-active' : ''}`}
            >
              {spec}
            </button>
          ))}
        </div>

        {selectedSpec && (
          <div className="inset-panel text-sm soft-text" style={{ animation: 'slideDownFade 0.2s ease' }}>
            <strong style={{ color: 'var(--sage-deep)' }}>{selectedSpec}:</strong>{' '}
            {FOCUS_NOTES[selectedSpec] ||
              'Tailored, evidence-based sessions paced gently around your lived context.'}
          </div>
        )}
      </div>
    </section>
  );
}
