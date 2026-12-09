import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  ShieldCheck,
  Lock,
  Eye,
  IndianRupee,
  Check,
  MessageCircleHeart,
  Globe,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import Button from '../components/common/Button';
import { DEMO_THERAPIST, DEMO_TIERS } from '../utils/demoData';
import { formatInr, formatSlotInTimezone } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import { useEntitlement } from '../hooks/useEntitlement';
import { usePractice } from '../context/PracticeContext';

const FEATURED_THERAPISTS = [
  {
    name: 'Dr. Ananya Sharma',
    slug: 'dr-sharma',
    city: 'Indiranagar, Bengaluru',
    credentials: 'M.Phil Clinical Psychology • 8+ yrs',
    headline: DEMO_THERAPIST.headline,
    fee: 1800,
    initials: 'AS',
  },
  {
    name: 'Kabir Verma',
    slug: 'dr-sharma',
    city: 'Bandra West, Mumbai',
    credentials: 'M.A. Counselling Psychology • 6+ yrs',
    headline: 'Grounded, trauma-informed counselling for creatives, founders, and young adults.',
    fee: 2000,
    initials: 'KV',
  },
  {
    name: 'Dr. Meera Iyer',
    slug: 'dr-sharma',
    city: 'Hauz Khas, New Delhi',
    credentials: 'Ph.D. Clinical Psychology • 10+ yrs',
    headline: 'Warm, structured therapy in English, Hindi, and Tamil for life transitions.',
    fee: 1600,
    initials: 'MI',
  },
];

const MINI_TIMEZONES = [
  { value: 'Asia/Kolkata', label: 'India (IST)' },
  { value: 'Europe/London', label: 'London (GMT/BST)' },
  { value: 'America/New_York', label: 'New York (EST)' },
  { value: 'Asia/Singapore', label: 'Singapore (SGT)' },
];

const FAQS = [
  {
    q: 'Are my private clinical notes ever visible to clients?',
    a: 'Never. Private clinical notes and Shared client takeaways are kept strictly separate. Clients can only ever see the takeaways and reflections you choose to share with them.',
  },
  {
    q: 'How do clients book across different timezones?',
    a: 'Clients choose their city or timezone right on your booking page. Every open slot automatically adjusts to their local clock, and once booked, that slot is immediately reserved so two people can never double-book.',
  },
  {
    q: 'Do clients need to download an app?',
    a: 'No app needed. Clients open your booking link, pick a session, pay safely via UPI or card, complete digital consent once, and message you right in their browser.',
  },
  {
    q: 'Can I start free and upgrade as my caseload grows?',
    a: 'Yes. Begin on the free Starter plan with your booking link, calendar, payments, and freeform notes. Upgrade to Growth or Practice anytime you want structured SOAP/DAP templates or deeper insights.',
  },
];

export default function HomePage() {
  const { switchTier, entitlements, isAuthenticated } = useAuth();
  const { canAccess, promptUpgrade } = useEntitlement();
  const { notify } = usePractice();
  const navigate = useNavigate();

  const [audienceRole, setAudienceRole] = useState('client'); // client | therapist
  const [activeTherapistIdx, setActiveTherapistIdx] = useState(0);
  const [selectedHeroSlot, setSelectedHeroSlot] = useState(1);

  const [activeLens, setActiveLens] = useState('notes');
  const [showClientViewOnly, setShowClientViewOnly] = useState(false);

  const [miniTz, setMiniTz] = useState('Asia/Kolkata');
  const [lockedMiniSlots, setLockedMiniSlots] = useState([]);

  const [sessionsPerWeek, setSessionsPerWeek] = useState(16);
  const [avgFeeInr, setAvgFeeInr] = useState(1800);
  const [calcTierKey, setCalcTierKey] = useState('growth');

  const [openFaq, setOpenFaq] = useState(0);

  const activeTherapist = FEATURED_THERAPISTS[activeTherapistIdx] || FEATURED_THERAPISTS[0];

  const miniSampleSlots = useMemo(() => {
    const base = new Date();
    base.setDate(base.getDate() + 1);
    return [10, 11.5, 16.5, 18].map((hr) => {
      const d = new Date(base);
      d.setHours(Math.floor(hr), hr % 1 === 0.5 ? 30 : 0, 0, 0);
      return d.toISOString();
    });
  }, []);

  const calcStats = useMemo(() => {
    const tier = DEMO_TIERS.find((t) => t.tierKey === calcTierKey) || DEMO_TIERS[1];
    const monthlySessions = sessionsPerWeek * 4;
    const gross = monthlySessions * avgFeeInr;
    const feeAmount = Math.round((gross * tier.platformFeePercent) / 100);
    const net = gross - feeAmount - tier.monthlyPriceInr;
    return { tier, monthlySessions, gross, feeAmount, net };
  }, [sessionsPerWeek, avgFeeInr, calcTierKey]);

  return (
    <div className="container page-section stack-xl">
      {/* Calm Hero */}
      <section className="grid grid-12 items-center">
        <div className="col-span-7 stack-md">
          <div className="flex flex-wrap items-center gap-3">
            <div className="role-switch" role="tablist" aria-label="Choose perspective">
              <button
                type="button"
                role="tab"
                aria-selected={audienceRole === 'client'}
                onClick={() => setAudienceRole('client')}
                className={`role-switch-btn ${audienceRole === 'client' ? 'is-active' : ''}`}
              >
                For Clients
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={audienceRole === 'therapist'}
                onClick={() => setAudienceRole('therapist')}
                className={`role-switch-btn ${audienceRole === 'therapist' ? 'is-active' : ''}`}
              >
                For Therapists
              </button>
            </div>
          </div>

          {audienceRole === 'client' ? (
            <>
              <h1 className="hero-title">
                Find calm support and book therapy{' '}
                <span className="hero-highlight">
                  without the friction
                  <svg viewBox="0 0 180 14" fill="none" className="hero-underline">
                    <path
                      d="M2 10.5C45 3.5 120 2 178 8.5"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                .
              </h1>

              <p className="text-base muted-text" style={{ maxWidth: '37rem', lineHeight: 1.7 }}>
                Everything happens in one serene space: read your therapist’s approach, pick a time
                in your own timezone, pay securely via UPI or card, complete digital consent once,
                and read helpful session takeaways anytime.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link to="/dr-sharma">
                  <Button variant="terracotta" size="lg">
                    Book a Session <ArrowRight className="icon-sm" />
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="outline" size="lg">
                    Create Account
                  </Button>
                </Link>
              </div>
            </>
          ) : (
            <>
              <h1 className="hero-title">
                A calm, complete home for your{' '}
                <span className="hero-highlight">
                  therapy clinic
                  <svg viewBox="0 0 180 14" fill="none" className="hero-underline">
                    <path
                      d="M2 10.5C45 3.5 120 2 178 8.5"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                .
              </h1>

              <p className="text-base muted-text" style={{ maxWidth: '37rem', lineHeight: 1.7 }}>
                No more jumping between calendar apps, payment screenshots, and scattered documents.
                Keep your public booking page, client records, private clinical notes, and GST
                invoices organized in one quiet, reliable workspace.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link to={isAuthenticated ? '/dashboard' : '/register'}>
                  <Button variant="primary" size="lg">
                    {isAuthenticated ? 'Go to Workspace' : 'Get Started Free'}{' '}
                    <ArrowRight className="icon-sm" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="outline" size="lg">
                    Therapist Log in
                  </Button>
                </Link>
              </div>
            </>
          )}

          <div className="trust-strip">
            <span className="trust-item">
              <ShieldCheck className="icon-sm" style={{ color: 'var(--sage)' }} />
              Private clinical notes stay strictly private
            </span>
            <span className="trust-item">
              <IndianRupee className="icon-sm" style={{ color: 'var(--terracotta)' }} />
              Easy UPI, cards &amp; GST receipts
            </span>
            <span className="trust-item">
              <Calendar className="icon-sm" style={{ color: 'var(--sage)' }} />
              Works in India &amp; every timezone
            </span>
          </div>
        </div>

        {/* Featured Therapist Quick-Booking Card */}
        <div className="col-span-5">
          <div className="tactile-card live-desk-card">
            <div className="flex items-center justify-between gap-2">
              <span className="eyebrow">Featured Clinicians</span>
              <div className="preset-chips">
                {FEATURED_THERAPISTS.map((p, idx) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => setActiveTherapistIdx(idx)}
                    className={`chip-btn ${activeTherapistIdx === idx ? 'is-active' : ''}`}
                  >
                    {p.name.split(' ').slice(-1)[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="live-desk-header">
              <div className="flex items-center gap-3">
                <div className="avatar-circle">{activeTherapist.initials}</div>
                <div>
                  <p className="card-title">{activeTherapist.name}</p>
                  <p className="text-xs muted-text">{activeTherapist.credentials}</p>
                  <p className="text-xs muted-text">{activeTherapist.city}</p>
                </div>
              </div>
            </div>

            <p className="text-sm soft-text" style={{ lineHeight: 1.6 }}>
              “{activeTherapist.headline}”
            </p>

            <div className="stack-sm">
              <p className="eyebrow muted-text">Available Tomorrow (IST)</p>
              <div className="slot-mini-grid">
                {['10:00 AM', '11:30 AM', '4:30 PM'].map((slot, i) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      setSelectedHeroSlot(i);
                      navigate(`/${activeTherapist.slug}`);
                    }}
                    className={`slot-mini-btn tabular-num ${
                      selectedHeroSlot === i ? 'is-selected' : ''
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <Link to={`/${activeTherapist.slug}`} className="inset-panel flex items-center justify-between">
              <div>
                <p className="text-xs font-bold">60-min Clarity Session</p>
                <p className="text-xs muted-text">Includes digital consent &amp; receipt</p>
              </div>
              <span className="tabular-num font-bold" style={{ color: 'var(--sage)' }}>
                {formatInr(activeTherapist.fee)} →
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4 Clear Steps Everyone Can Understand */}
      <section className="stack-md">
        <div className="text-center stack-sm" style={{ maxWidth: '40rem', margin: '0 auto' }}>
          <p className="eyebrow">How Unfazed Works</p>
          <h2 className="section-title">Everything care needs, in four gentle steps</h2>
        </div>

        <div className="grid grid-4 grid-sm-2">
          {[
            {
              step: '01',
              title: 'One Calm Profile',
              desc: 'Clients visit a therapist’s dedicated page to learn about their approach, languages, and fees.',
              to: '/dr-sharma',
              action: 'View Profile',
            },
            {
              step: '02',
              title: 'Effortless Booking',
              desc: 'Pick a time in your own timezone and pay securely via UPI or card—no back-and-forth messaging.',
              to: '/dr-sharma',
              action: 'Book a Slot',
            },
            {
              step: '03',
              title: 'Paperless Onboarding',
              desc: 'New clients fill out intake details and sign digital consent once before their first session.',
              to: '/portal',
              action: 'Open Client Portal',
            },
            {
              step: '04',
              title: 'Notes & Continuity',
              desc: 'Keep private clinical notes separate from shared takeaways, chat securely, and manage packages.',
              to: '/dashboard',
              action: 'Open Workspace',
            },
          ].map((item) => (
            <Link
              key={item.step}
              to={item.to}
              className="card card-interactive p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <span className="eyebrow eyebrow-clay tabular-num">STEP {item.step}</span>
                <h3 className="card-title mt-1">{item.title}</h3>
                <p className="text-xs muted-text mt-2" style={{ lineHeight: 1.6 }}>
                  {item.desc}
                </p>
              </div>
              <span className="text-xs font-bold flex items-center gap-1" style={{ color: 'var(--sage)' }}>
                {item.action} <ArrowRight className="icon-xs" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Interactive Feature Walkthrough */}
      <section className="card explorer-card stack-lg">
        <div className="explorer-header">
          <div>
            <p className="eyebrow eyebrow-clay">Core Capabilities</p>
            <h2 className="section-title mt-1">Designed for privacy, clarity, and continuity</h2>
          </div>

          <div className="explorer-tabs">
            {[
              { id: 'notes', label: '1. Private vs. Shared Notes' },
              { id: 'timezone', label: '2. Timezone & Booking' },
              { id: 'plans', label: '3. Flexible Plans' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveLens(tab.id)}
                className={`explorer-tab ${activeLens === tab.id ? 'is-active' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeLens === 'notes' && (
          <div className="stack-md">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm muted-text">
                Compare what a therapist records privately with what a client sees inside their
                portal:
              </p>
              <Button
                variant={showClientViewOnly ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setShowClientViewOnly((prev) => !prev)}
              >
                <Eye className="icon-xs" />
                {showClientViewOnly ? 'Showing Client View' : 'Show Client View Only'}
              </Button>
            </div>

            <div className="grid grid-2">
              <div className={`note-compare-box ${showClientViewOnly ? 'is-redacted' : ''}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="badge badge-clay">
                    <Lock className="icon-xs" />
                    {showClientViewOnly ? 'Hidden from Client' : 'Private Clinical Note'}
                  </span>
                  <span className="text-xs muted-text">Therapist Only</span>
                </div>
                <h3 className="card-title">Session #4 — Clinical Observations</h3>
                <p className="text-sm muted-text" style={{ lineHeight: 1.65 }}>
                  {showClientViewOnly
                    ? 'Private clinical notes are never sent to the client portal.'
                    : '“Client showed visible relief when naming workplace perfectionism. Check in on sleep routine before next week’s review.”'}
                </p>
              </div>

              <div className="note-compare-box is-shared">
                <div className="flex items-center justify-between gap-2">
                  <span className="badge badge-sage">
                    <Eye className="icon-xs" /> Shared Client Takeaway
                  </span>
                  <span className="text-xs" style={{ color: 'var(--sage-deep)' }}>
                    Visible in Client Portal
                  </span>
                </div>
                <h3 className="card-title">Your Gentle Practice for This Week</h3>
                <p className="text-sm soft-text" style={{ lineHeight: 1.65 }}>
                  “Try the 5:30 PM shutdown ritual: jot tomorrow’s top two priorities on paper, close
                  your laptop, and take a 10-minute walk without notifications.”
                </p>
                <Link
                  to="/dashboard/notes"
                  className="text-xs font-bold flex items-center gap-1 mt-1"
                  style={{ color: 'var(--sage)' }}
                >
                  Open Clinical Notes <ArrowRight className="icon-xs" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {activeLens === 'timezone' && (
          <div className="inset-panel stack-md" style={{ padding: '1.5rem' }}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="card-title">Instant Timezone Conversion &amp; Slot Reservation</h3>
                <p className="text-sm muted-text mt-1">
                  Choose a timezone to convert times automatically, and select a slot to reserve it:
                </p>
              </div>
              <div className="badge badge-neutral" style={{ padding: '0.35rem 0.75rem' }}>
                <Globe className="icon-xs" style={{ color: 'var(--terracotta)' }} />
                <select
                  aria-label="Client timezone"
                  value={miniTz}
                  onChange={(e) => setMiniTz(e.target.value)}
                  style={{ border: 'none', background: 'transparent', fontWeight: 600, outline: 'none' }}
                >
                  {MINI_TIMEZONES.map((tz) => (
                    <option key={tz.value} value={tz.value}>
                      {tz.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-sm-4 grid-4">
              {miniSampleSlots.map((iso) => {
                const isBooked = lockedMiniSlots.includes(iso);
                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={isBooked}
                    onClick={() => {
                      setLockedMiniSlots((prev) => [...prev, iso]);
                      notify(`Reserved ${formatSlotInTimezone(iso, miniTz)}.`);
                    }}
                    className="slot-btn tabular-num"
                    style={
                      isBooked
                        ? { opacity: 0.45, textDecoration: 'line-through', cursor: 'not-allowed' }
                        : {}
                    }
                  >
                    {isBooked ? 'Booked' : formatSlotInTimezone(iso, miniTz)}
                  </button>
                );
              })}
            </div>
            {lockedMiniSlots.length > 0 && (
              <div>
                <button type="button" className="chip-btn" onClick={() => setLockedMiniSlots([])}>
                  Clear selection
                </button>
              </div>
            )}
          </div>
        )}

        {activeLens === 'plans' && (
          <div className="inset-panel stack-md" style={{ padding: '1.5rem' }}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="card-title">Plans That Grow With Your Caseload</h3>
                <p className="text-sm muted-text mt-1">
                  Compare what is included across Starter, Growth, and Practice tiers:
                </p>
              </div>
              <div className="preset-chips">
                {DEMO_TIERS.map((t) => (
                  <button
                    key={t.tierKey}
                    type="button"
                    onClick={() => {
                      switchTier(t.tierKey);
                      notify(`Selected ${t.displayName} Plan`);
                    }}
                    className={`chip-btn ${entitlements?.tierKey === t.tierKey ? 'is-active' : ''}`}
                  >
                    {t.displayName}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-sm-3">
              <div className="card p-4">
                <p className="text-xs muted-text">Active Client Limit</p>
                <p className="tabular-num text-lg font-bold mt-1">
                  {entitlements?.caps?.activeClients === -1
                    ? 'Unlimited clients'
                    : `Up to ${entitlements?.caps?.activeClients} clients`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!canAccess('soapNotes')) {
                    promptUpgrade('soapNotes', 'Structured SOAP & DAP note templates are included on Growth & Practice.');
                  } else {
                    notify('Structured SOAP & DAP notes are included in this plan.');
                  }
                }}
                className="card card-interactive p-4 text-left"
                style={{ cursor: 'pointer' }}
              >
                <p className="text-xs muted-text">Structured SOAP / DAP Notes</p>
                <p
                  className="text-base font-bold mt-1"
                  style={{ color: canAccess('soapNotes') ? 'var(--sage)' : 'var(--terracotta)' }}
                >
                  {canAccess('soapNotes') ? 'Included ✓' : 'Upgrade to unlock →'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!canAccess('advancedAnalytics')) {
                    promptUpgrade('advancedAnalytics', 'Monthly earnings & attendance insights are included on Practice.');
                  } else {
                    notify('Earnings & attendance insights are included in this plan.');
                  }
                }}
                className="card card-interactive p-4 text-left"
                style={{ cursor: 'pointer' }}
              >
                <p className="text-xs muted-text">Earnings &amp; Attendance Insights</p>
                <p
                  className="text-base font-bold mt-1"
                  style={{
                    color: canAccess('advancedAnalytics') ? 'var(--sage)' : 'var(--terracotta)',
                  }}
                >
                  {canAccess('advancedAnalytics') ? 'Included ✓' : 'Upgrade to unlock →'}
                </p>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Monthly Earnings Estimator */}
      <section className="card calc-card">
        <div className="grid grid-12 items-center">
          <div className="col-span-7 stack-md">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="icon-md" style={{ color: 'var(--sage)' }} />
              <p className="eyebrow">Earnings Estimator</p>
            </div>
            <h2 className="section-title">See what you keep each month</h2>

            <div className="field-group">
              <div className="flex justify-between text-sm font-semibold">
                <label htmlFor="sessions-slider">Sessions per week</label>
                <span className="tabular-num" style={{ color: 'var(--sage)' }}>
                  {sessionsPerWeek} / week ({calcStats.monthlySessions} per month)
                </span>
              </div>
              <input
                id="sessions-slider"
                type="range"
                min="4"
                max="36"
                step="1"
                value={sessionsPerWeek}
                onChange={(e) => setSessionsPerWeek(Number(e.target.value))}
                className="range-slider"
              />
            </div>

            <div className="field-group">
              <div className="flex justify-between text-sm font-semibold">
                <label htmlFor="fee-slider">Session fee (INR)</label>
                <span className="tabular-num" style={{ color: 'var(--terracotta)' }}>
                  {formatInr(avgFeeInr)}
                </span>
              </div>
              <input
                id="fee-slider"
                type="range"
                min="800"
                max="4000"
                step="100"
                value={avgFeeInr}
                onChange={(e) => setAvgFeeInr(Number(e.target.value))}
                className="range-slider"
              />
            </div>

            <div className="field-group">
              <span className="field-label">Select a Plan</span>
              <div className="preset-chips">
                {DEMO_TIERS.map((t) => (
                  <button
                    key={t.tierKey}
                    type="button"
                    onClick={() => setCalcTierKey(t.tierKey)}
                    className={`chip-btn ${calcTierKey === t.tierKey ? 'is-active' : ''}`}
                  >
                    {t.displayName} ({t.platformFeePercent}% fee)
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="col-span-5">
            <div className="calc-result-panel">
              <div>
                <p
                  className="text-xs"
                  style={{ opacity: 0.82, textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 700 }}
                >
                  Estimated Monthly Take-Home
                </p>
                <p className="calc-result-value tabular-num mt-1">{formatInr(calcStats.net)}</p>
                <p className="text-xs mt-1" style={{ opacity: 0.85, lineHeight: 1.5 }}>
                  After {calcStats.tier.platformFeePercent}% payment fee (
                  {formatInr(calcStats.feeAmount)}) &amp;{' '}
                  {calcStats.tier.monthlyPriceInr === 0
                    ? 'free Starter plan'
                    : `${formatInr(calcStats.tier.monthlyPriceInr)} ${calcStats.tier.displayName} plan`}
                </p>
              </div>

              <div
                className="flex items-center justify-between pt-3"
                style={{ borderTop: '1px solid rgba(255,255,255,0.18)' }}
              >
                <div>
                  <p className="text-xs" style={{ opacity: 0.78 }}>
                    Total Session Value
                  </p>
                  <p className="text-base font-bold tabular-num">{formatInr(calcStats.gross)}</p>
                </div>
                <Link to="/register">
                  <Button variant="terracotta" size="sm">
                    Get Started <ArrowRight className="icon-xs" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Plans */}
      <section className="stack-lg">
        <div className="text-center stack-sm" style={{ maxWidth: '38rem', margin: '0 auto' }}>
          <p className="eyebrow">Transparent Plans</p>
          <h2 className="section-title">Start free, grow at your own pace</h2>
          <p className="text-sm muted-text">
            Simple monthly pricing designed for independent therapists across India.
          </p>
        </div>

        <div className="grid grid-3">
          {DEMO_TIERS.map((tier) => {
            const isActive = isAuthenticated && entitlements?.tierKey === tier.tierKey;
            return (
              <div
                key={tier.tierKey}
                className={`card card-interactive pricing-card ${
                  tier.tierKey === 'growth' ? 'is-featured' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-bold">{tier.displayName}</h3>
                    {tier.tierKey === 'growth' && <span className="badge badge-sage">Popular</span>}
                  </div>
                  <p className="text-xs muted-text mt-1">{tier.tagline}</p>

                  <div className="flex items-end gap-1 mt-4">
                    <span className="tabular-num" style={{ fontSize: '1.9rem', fontWeight: 800 }}>
                      {tier.monthlyPriceInr === 0 ? '₹0' : formatInr(tier.monthlyPriceInr)}
                    </span>
                    <span className="text-xs muted-text" style={{ marginBottom: '0.3rem' }}>
                      / month
                    </span>
                  </div>
                  <p className="text-xs muted-text mt-1">
                    {tier.platformFeePercent}% payment processing &amp; platform fee
                  </p>

                  <ul className="feature-list">
                    <li>
                      <Check className="icon-sm" style={{ color: 'var(--sage)' }} />
                      {tier.caps.activeClients === -1
                        ? 'Unlimited active clients'
                        : `Up to ${tier.caps.activeClients} active clients`}
                    </li>
                    <li>
                      <Check className="icon-sm" style={{ color: 'var(--sage)' }} />
                      {tier.features.soapNotes
                        ? 'Structured SOAP & DAP clinical notes'
                        : 'Easy freeform clinical notes'}
                    </li>
                    <li>
                      <Check className="icon-sm" style={{ color: 'var(--sage)' }} />
                      {tier.features.advancedAnalytics
                        ? 'Full revenue & attendance insights'
                        : 'Calendar, chat & GST invoices'}
                    </li>
                  </ul>
                </div>

                <Button
                  variant={isActive ? 'outline' : 'primary'}
                  fullWidth
                  onClick={() => {
                    switchTier(tier.tierKey);
                    if (isAuthenticated) {
                      notify(`Switched your account to the ${tier.displayName} Plan.`);
                    } else {
                      navigate('/register');
                    }
                  }}
                >
                  {isActive
                    ? 'Current Plan'
                    : tier.monthlyPriceInr === 0
                      ? 'Get Started Free'
                      : `Choose ${tier.displayName}`}
                </Button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Calm FAQ Section */}
      <section className="stack-md" style={{ maxWidth: '48rem', margin: '0 auto', width: '100%' }}>
        <div className="text-center stack-sm">
          <p className="eyebrow">Good to Know</p>
          <h2 className="section-title">Common questions, answered simply</h2>
        </div>

        <div className="faq-list">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
                <button
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                >
                  <span>{item.q}</span>
                  {isOpen ? (
                    <ChevronUp className="icon-sm" style={{ color: 'var(--sage)' }} />
                  ) : (
                    <ChevronDown className="icon-sm muted-text" />
                  )}
                </button>
                {isOpen && <div className="faq-body">{item.a}</div>}
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <div className="flex items-center gap-2">
          <MessageCircleHeart className="icon-sm" style={{ color: 'var(--terracotta)' }} />
          <span>Unfazed — Mindful care &amp; clinic management for mental health professionals in India.</span>
        </div>
        <div className="footer-links">
          <Link to="/dr-sharma">Book a Session</Link>
          <Link to="/portal">Client Portal</Link>
          <Link to="/dashboard">Workspace</Link>
          <Link to="/payment">Session Packages</Link>
          <Link to="/register">Sign up</Link>
          <Link to="/login">Log in</Link>
        </div>
      </footer>
    </div>
  );
}
