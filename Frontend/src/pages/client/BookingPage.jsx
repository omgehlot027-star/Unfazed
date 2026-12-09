import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Package as PackageIcon, CheckCircle2, Sparkles, Wind } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import { DEMO_PACKAGES, DEMO_THERAPIST } from '../../utils/demoData';
import { formatInr, formatSlotInTimezone } from '../../utils/formatters';
import Hero from '../../components/profile/Hero';
import About from '../../components/profile/About';
import ServiceCard from '../../components/profile/ServiceCard';
import Calendar from '../../components/scheduling/Calendar';
import SlotPicker from '../../components/scheduling/SlotPicker';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import CheckoutForm from '../../components/payments/CheckoutForm';
import InvoiceView from '../../components/payments/InvoiceView';
import { usePractice } from '../../context/PracticeContext';
import { useAuth } from '../../context/AuthContext';

function buildLocalSlotsForDate(dateObj, durationMin, bookedIsos, weeklyAvailability) {
  const dayRule = weeklyAvailability?.find((d) => d.dayOfWeek === dateObj.getDay());
  if (dayRule && !dayRule.enabled) return [];
  if (!dayRule && dateObj.getDay() === 0) return [];

  const dateStr = format(dateObj, 'yyyy-MM-dd');
  const hours = [10, 11.5, 14, 15.5, 17];
  return hours
    .map((h) => {
      const hh = String(Math.floor(h)).padStart(2, '0');
      const mm = h % 1 === 0.5 ? '30' : '00';
      const start = new Date(`${dateStr}T${hh}:${mm}:00+05:30`);
      return {
        startIso: start.toISOString(),
        endIso: new Date(start.getTime() + durationMin * 60000).toISOString(),
        durationMin,
      };
    })
    .filter((slot) => !bookedIsos.includes(slot.startIso));
}

export default function BookingPage() {
  const { slug = 'dr-sharma' } = useParams();
  const { entitlements } = useAuth();
  const {
    bookedSlotIsos,
    weeklyAvailability,
    bookSession,
    joinWaitlist,
    pushEvent,
    notify,
  } = usePractice();

  const [therapist, setTherapist] = useState(DEMO_THERAPIST);
  const [packages, setPackages] = useState(DEMO_PACKAGES);
  const [selectedService, setSelectedService] = useState(DEMO_THERAPIST.services[0]);
  const [selectedDate, setSelectedDate] = useState(() => new Date(Date.now() + 86400000));
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const [bookingStep, setBookingStep] = useState('details'); // details | checkout | done
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [clientForm, setClientForm] = useState({ name: '', email: '', phone: '' });
  const [inquiryForm, setInquiryForm] = useState({ name: '', email: '', concern: '' });
  const [confirmedPayment, setConfirmedPayment] = useState(null);
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState('Inhale softly (4s)');

  useEffect(() => {
    if (!breathingActive) return;
    const phases = [
      'Inhale softly (4s)',
      'Hold gently (2s)',
      'Exhale slowly (4s)',
    ];
    let idx = 0;
    const timer = setInterval(() => {
      idx = (idx + 1) % phases.length;
      setBreathPhase(phases[idx]);
    }, 3300);
    return () => clearInterval(timer);
  }, [breathingActive]);

  useEffect(() => {
    axiosInstance
      .get(`/therapists/public/${slug}`)
      .then((res) => {
        if (res.data?.therapist) setTherapist(res.data.therapist);
        if (res.data?.packages?.length) setPackages(res.data.packages);
      })
      .catch(() => {
        setTherapist({ ...DEMO_THERAPIST, slug });
        setPackages(DEMO_PACKAGES);
      });
  }, [slug]);

  useEffect(() => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const duration = selectedService?.durationMin || 60;

    axiosInstance
      .get(`/scheduling/public/${slug}/slots`, { params: { date: dateStr, duration } })
      .then((res) => {
        const fetched = (res.data.slots || []).filter(
          (s) => !bookedSlotIsos.includes(s.startIso)
        );
        setSlots(fetched);
      })
      .catch(() => {
        setSlots(
          buildLocalSlotsForDate(selectedDate, duration, bookedSlotIsos, weeklyAvailability)
        );
      });
  }, [slug, selectedDate, selectedService, bookedSlotIsos, weeklyAvailability]);

  function handleStartBooking(service) {
    if (service) setSelectedService(service);
    document.getElementById('booking-calendar')?.scrollIntoView({ behavior: 'smooth' });
    notify(`Selected "${service?.title}". Pick a date and time below.`);
  }

  function handleContinueToCheckout(e) {
    e.preventDefault();
    setBookingStep('checkout');
  }

  async function handlePaymentComplete(paymentMeta) {
    try {
      await axiosInstance.post('/scheduling/book', {
        slug,
        clientName: clientForm.name,
        clientEmail: clientForm.email,
        clientPhone: clientForm.phone,
        startIso: selectedSlot.startIso,
        durationMin: selectedService.durationMin,
        serviceTitle: selectedService.title,
        clientTimezone: timezone,
      });
    } catch {
      // Handled seamlessly in PracticeContext sandbox
    }

    bookSession({
      clientName: clientForm.name,
      clientEmail: clientForm.email,
      clientPhone: clientForm.phone,
      startIso: selectedSlot.startIso,
      durationMin: selectedService.durationMin,
      serviceTitle: selectedService.title,
      amountInr: selectedService.priceInr,
      paymentMeta,
      platformFeePercent: entitlements?.platformFeePercent ?? 2,
    });

    setConfirmedPayment(paymentMeta);
    setBookingStep('done');
  }

  async function handleInquirySubmit(e) {
    e.preventDefault();
    try {
      await axiosInstance.post(`/therapists/public/${slug}/inquiries`, inquiryForm);
    } catch {
      // sandbox fallback
    }
    pushEvent(
      'LEAD_INQUIRY',
      'Public Profile',
      `New note from ${inquiryForm.name}: "${inquiryForm.concern.slice(0, 60)}"`
    );
    setInquiryModalOpen(false);
    setInquiryForm({ name: '', email: '', concern: '' });
    notify(`Your note has been gently delivered to ${therapist?.name || 'Dr. Sharma'}.`);
  }

  function handleWaitlist() {
    joinWaitlist(format(selectedDate, 'EEE, dd MMM'), clientForm.email || 'visitor@example.in');
  }

  return (
    <div className="container container-narrow page-section stack-lg">
      <Hero
        therapist={therapist}
        nextOpenLabel={
          slots[0] ? `${format(selectedDate, 'EEE')}, ${formatSlotInTimezone(slots[0].startIso, timezone)}` : 'Join waitlist'
        }
        onBookClick={() => {
          document.getElementById('booking-calendar')?.scrollIntoView({ behavior: 'smooth' });
        }}
        onInquireClick={() => setInquiryModalOpen(true)}
      />

      {/* Interactive Grounding Micro-Widget */}
      <div className="breathing-widget">
        <div className="flex items-center gap-3">
          <div className={`breathing-orb ${breathingActive ? 'is-running' : ''}`}>
            <Wind className="icon-sm" />
          </div>
          <div>
            <p className="text-sm font-bold" style={{ color: 'var(--sage-deep)' }}>
              {breathingActive ? breathPhase : 'Take a calm breath before choosing a slot'}
            </p>
            <p className="text-xs muted-text">
              {breathingActive
                ? 'Follow the rhythm — no rush to decide.'
                : 'Optional 30-second somatic pause while browsing availability.'}
            </p>
          </div>
        </div>

        <Button
          variant={breathingActive ? 'outline' : 'primary'}
          size="sm"
          onClick={() => setBreathingActive((prev) => !prev)}
        >
          {breathingActive ? 'Pause Exercise' : 'Start Guided Breath'}
        </Button>
      </div>

      <About therapist={therapist} />

      {/* Services */}
      <section className="stack-md">
        <div>
          <p className="eyebrow eyebrow-clay">Session Formats</p>
          <h2 className="section-title mt-1">Ways we can work together</h2>
        </div>

        <div className="grid grid-3">
          {(therapist?.services || []).map((svc) => (
            <ServiceCard
              key={svc._id || svc.title}
              service={svc}
              isSelected={selectedService?.title === svc.title}
              onSelect={handleStartBooking}
            />
          ))}
        </div>
      </section>

      {/* Interactive Timezone-aware Booking Calendar */}
      <section id="booking-calendar" className="card p-6 stack-lg">
        <div className="divider-bottom flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Live Availability</p>
            <h2 className="section-title mt-1">Book “{selectedService?.title}”</h2>
          </div>
          <span className="badge badge-neutral tabular-num" style={{ padding: '0.45rem 0.9rem', fontSize: '0.84rem' }}>
            {selectedService?.durationMin} min • {formatInr(selectedService?.priceInr)}
          </span>
        </div>

        <div className="grid grid-12">
          <div className="col-span-6">
            <Calendar selectedDate={selectedDate} onSelectDate={setSelectedDate} />
          </div>
          <div className="col-span-6">
            <SlotPicker
              slots={slots}
              selectedSlot={selectedSlot}
              onSelectSlot={(slot) => {
                setSelectedSlot(slot);
                setBookingStep('details');
                setBookingModalOpen(true);
              }}
              timezone={timezone}
              onTimezoneChange={setTimezone}
              onJoinWaitlist={handleWaitlist}
            />
          </div>
        </div>
      </section>

      {/* Multi-session Packages */}
      <section className="stack-md">
        <div className="flex items-center gap-2">
          <PackageIcon className="icon-md" style={{ color: 'var(--sage)' }} />
          <h2 className="section-title">Continuity Packages</h2>
        </div>

        <div className="grid grid-2">
          {packages.map((pkg) => (
            <div key={pkg._id} className="card card-interactive p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="badge badge-clay">
                    {pkg.sessionCount} Sessions • Valid {pkg.validityDays} days
                  </span>
                  <span className="tabular-num text-xs font-bold" style={{ color: 'var(--sage)' }}>
                    {formatInr(pkg.perSessionRate)} / session
                  </span>
                </div>
                <h3 className="card-title mt-3">{pkg.title}</h3>
                <p className="text-sm muted-text mt-1">{pkg.description}</p>
              </div>

              <div className="divider-top flex items-center justify-between">
                <span className="tabular-num text-xl font-bold">{formatInr(pkg.totalAmount)}</span>
                <Link to="/payment">
                  <Button variant="outline" size="sm">
                    Purchase Pack
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Booking + Checkout Modal */}
      <Modal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        title={
          bookingStep === 'done'
            ? 'Session Confirmed'
            : bookingStep === 'checkout'
              ? 'Complete Advance Payment'
              : 'Confirm Your Details'
        }
        subtitle={
          selectedSlot
            ? `${format(selectedDate, 'EEE, dd MMM')} at ${formatSlotInTimezone(
                selectedSlot.startIso,
                timezone
              )} (${timezone})`
            : ''
        }
      >
        {bookingStep === 'details' && (
          <form onSubmit={handleContinueToCheckout} className="stack-sm">
            <div className="field-group">
              <label className="field-label" htmlFor="bk-name">
                Your Full Name
              </label>
              <input
                id="bk-name"
                required
                placeholder="Aarav Mehta"
                value={clientForm.name}
                onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                className="input"
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="bk-email">
                Email Address
              </label>
              <input
                id="bk-email"
                type="email"
                required
                placeholder="aarav@example.in"
                value={clientForm.email}
                onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                className="input"
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="bk-phone">
                WhatsApp / Phone
              </label>
              <input
                id="bk-phone"
                placeholder="+91 98xxx xxxxx"
                value={clientForm.phone}
                onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                className="input"
              />
            </div>
            <Button type="submit" variant="primary" size="lg" fullWidth>
              Continue to Payment
            </Button>
          </form>
        )}

        {bookingStep === 'checkout' && (
          <CheckoutForm
            title={selectedService?.title}
            amountInr={selectedService?.priceInr}
            clientName={clientForm.name}
            clientEmail={clientForm.email}
            onPaymentSuccess={handlePaymentComplete}
          />
        )}

        {bookingStep === 'done' && (
          <div className="stack-md">
            <div className="banner banner-sage">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="icon-md" style={{ marginTop: '2px' }} />
                <div className="text-sm">
                  <strong>Your session is booked!</strong> This time is now reserved solely for
                  you and removed from open availability.
                </div>
              </div>
            </div>

            <InvoiceView
              payment={confirmedPayment}
              therapist={therapist}
              clientName={clientForm.name}
            />

            <Link to="/portal">
              <Button variant="primary" fullWidth>
                <Sparkles className="icon-sm" /> Complete Pre-Session Intake & Consent in Portal
              </Button>
            </Link>
          </div>
        )}
      </Modal>

      {/* Quick Inquiry Modal */}
      <Modal
        isOpen={inquiryModalOpen}
        onClose={() => setInquiryModalOpen(false)}
        title={`Write a short note to ${therapist?.name}`}
        subtitle="Not sure which slot fits? Share a brief question first."
      >
        <form onSubmit={handleInquirySubmit} className="stack-sm">
          <input
            required
            placeholder="Your name"
            value={inquiryForm.name}
            onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
            className="input"
          />
          <input
            type="email"
            required
            placeholder="Your email"
            value={inquiryForm.email}
            onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })}
            className="input"
          />
          <textarea
            rows={4}
            required
            placeholder="What brings you to therapy right now?"
            value={inquiryForm.concern}
            onChange={(e) => setInquiryForm({ ...inquiryForm, concern: e.target.value })}
            className="textarea"
          />
          <Button type="submit" variant="terracotta" fullWidth>
            Send Note
          </Button>
        </form>
      </Modal>
    </div>
  );
}
