import React from 'react';
import { MapPin, Globe2, ShieldCheck, Calendar } from 'lucide-react';
import Button from '../common/Button';

export default function Hero({ therapist, onBookClick, onInquireClick, nextOpenLabel }) {
  const initials = (therapist?.name || 'AS')
    .split(' ')
    .filter((w) => !w.startsWith('Dr'))
    .slice(0, 2)
    .map((w) => w[0])
    .join('');

  return (
    <section className="profile-hero">
      <div className="hero-orb-1" />
      <div className="hero-orb-2" />

      <div className="grid grid-12 items-center" style={{ position: 'relative' }}>
        <div className="col-span-8 stack-md">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge badge-sage">
              <ShieldCheck className="icon-xs" /> Verified Mental Health Practitioner
            </span>
          </div>

          <div>
            <h1 className="page-title" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
              {therapist?.name}
            </h1>
            <p className="text-sm font-semibold mt-2" style={{ color: 'var(--sage)' }}>
              {therapist?.credentials}
            </p>
          </div>

          <p className="text-lg soft-text" style={{ lineHeight: 1.55, fontWeight: 500 }}>
            “{therapist?.headline}”
          </p>

          <div className="flex flex-wrap items-center gap-4 text-sm muted-text">
            <span className="flex items-center gap-1">
              <MapPin className="icon-sm" style={{ color: 'var(--terracotta)' }} />
              {therapist?.city}
            </span>
            <span className="flex items-center gap-1">
              <Globe2 className="icon-sm" style={{ color: 'var(--sage)' }} />
              {(therapist?.languages || []).join(' • ')}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-1">
            <Button variant="terracotta" size="lg" onClick={onBookClick}>
              <Calendar className="icon-sm" /> Book a Session
            </Button>
            <Button variant="outline" size="lg" onClick={onInquireClick}>
              Write a Quick Note First
            </Button>
          </div>
        </div>

        <div className="col-span-4 flex justify-center">
          <div className="tactile-card p-6 text-center" style={{ width: '100%', maxWidth: '20rem' }}>
            <div className="avatar-circle avatar-circle-lg">{initials || 'AS'}</div>
            <p className="card-title mt-4">
              {therapist?.yearsExperience || 8}+ Years in Practice
            </p>
            <p className="text-xs muted-text mt-1">
              Video across India &amp; In-person in {therapist?.city?.split(',')[0] || 'Bengaluru'}
            </p>
            <div className="divider-top mt-4 flex justify-between text-xs">
              <span className="muted-text">Next open slot</span>
              <span className="tabular-num font-bold" style={{ color: 'var(--sage)' }}>
                {nextOpenLabel || 'Tomorrow, 11:00 AM'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
