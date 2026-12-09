require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const Therapist = require('../models/Therapist');
const Client = require('../models/Client');
const Availability = require('../models/Availability');
const Session = require('../models/Session');
const SessionNote = require('../models/SessionNote');
const Package = require('../models/Package');
const Payment = require('../models/Payment');
const Lead = require('../models/Lead');
const { ensureDefaultTierConfigs } = require('../services/entitlementService');

async function runSeed() {
  await connectDB();
  await ensureDefaultTierConfigs();

  const email = 'ananya@unfazed.in';
  let therapist = await Therapist.findOne({ email });

  if (!therapist) {
    const password_hash = await bcrypt.hash('unfazed123', 10);
    therapist = await Therapist.create({
      email,
      password_hash,
      name: 'Dr. Ananya Sharma',
      slug: 'dr-sharma',
      credentials: 'M.Phil Clinical Psychology • RCI #A78412',
      headline: 'Warm, trauma-informed therapy for high-performing minds and gentle souls.',
      bio: 'Over 8 years supporting young adults, founders, and creatives across Bengaluru and online across India. I blend Acceptance & Commitment Therapy (ACT), CBT, and somatic grounding.',
      city: 'Indiranagar, Bengaluru',
      specializations: ['Burnout & Work Anxiety', 'Relational Patterns', 'Grief & Life Transitions', 'Perfectionism'],
      languages: ['English', 'Hindi', 'Kannada'],
      yearsExperience: 8,
      sessionFeeInr: 1800,
      subscriptionTier: 'growth',
      services: [
        {
          title: 'First Clarity Conversation',
          durationMin: 60,
          priceInr: 1800,
          mode: 'Video',
          description: 'An unhurried 60-minute intake session to map what feels heavy and chart next steps.',
        },
        {
          title: 'Ongoing Individual Therapy',
          durationMin: 45,
          priceInr: 1600,
          mode: 'Hybrid',
          description: 'Weekly or bi-weekly sessions tailored to nervous-system regulation and cognitive clarity.',
        },
        {
          title: 'Deep-Dive Couple Dialogue',
          durationMin: 90,
          priceInr: 2800,
          mode: 'In-Person',
          description: 'Guided 90-minute relational session in Indiranagar or via secure video.',
        },
      ],
    });
  }

  await Availability.findOneAndUpdate(
    { therapist_id: therapist._id },
    { therapist_id: therapist._id, bufferMinutes: 15, defaultDurationMin: 60 },
    { upsert: true, new: true }
  );

  const clientCount = await Client.countDocuments({ therapist_id: therapist._id });
  if (clientCount === 0) {
    const clients = await Client.insertMany([
      {
        therapist_id: therapist._id,
        name: 'Rohan Kulkarni',
        email: 'rohan.k@example.in',
        phone: '+91 98201 44120',
        status: 'active',
        tags: ['Burnout', 'ACT', 'Weekly'],
        lastSessionAt: new Date(Date.now() - 4 * 86400000),
        consent: { accepted: true, timestamp: new Date(Date.now() - 30 * 86400000), version: 'v1.0-india-dpdp' },
        intake: {
          age: 29,
          city: 'Mumbai',
          presentingConcern: 'Chronic Sunday dread and difficulty switching off after work.',
          goals: 'Establish sustainable boundaries without guilt.',
          submittedAt: new Date(Date.now() - 30 * 86400000),
        },
      },
      {
        therapist_id: therapist._id,
        name: 'Meera Nair',
        email: 'meera.nair@example.in',
        phone: '+91 97402 18890',
        status: 'active',
        tags: ['Relationships', 'Bi-weekly'],
        lastSessionAt: new Date(Date.now() - 9 * 86400000),
        consent: { accepted: true, timestamp: new Date(Date.now() - 45 * 86400000), version: 'v1.0-india-dpdp' },
        intake: {
          age: 33,
          city: 'Bengaluru',
          presentingConcern: 'Navigating family expectations while moving cities.',
          goals: 'Communicate clearly with parents while protecting autonomy.',
          submittedAt: new Date(Date.now() - 45 * 86400000),
        },
      },
      {
        therapist_id: therapist._id,
        name: 'Kabir Malhotra',
        email: 'kabir.m@example.in',
        phone: '+91 98111 73210',
        status: 'onboarding',
        tags: ['Sleep', 'Intake Pending'],
        consent: { accepted: false },
      },
    ]);

    const pkgCount = await Package.countDocuments({ therapist_id: therapist._id });
    if (pkgCount === 0) {
      await Package.insertMany([
        {
          therapist_id: therapist._id,
          title: '3-Session Grounding Pack',
          description: 'Ideal for short-term clarity around a transition or decision.',
          sessionCount: 3,
          totalAmount: 4800,
          perSessionRate: 1600,
          validityDays: 60,
        },
        {
          therapist_id: therapist._id,
          title: '6-Session Continuity Pack',
          description: 'Consistent bi-weekly rhythm with priority slot access.',
          sessionCount: 6,
          totalAmount: 9000,
          perSessionRate: 1500,
          validityDays: 120,
        },
      ]);
    }

    const now = Date.now();
    await Session.insertMany([
      {
        therapist_id: therapist._id,
        client_id: clients[0]._id,
        serviceTitle: 'Ongoing Individual Therapy',
        startTime: new Date(now - 4 * 86400000),
        endTime: new Date(now - 4 * 86400000 + 45 * 60000),
        durationMin: 45,
        status: 'completed',
        feeInr: 1800,
      },
      {
        therapist_id: therapist._id,
        client_id: clients[1]._id,
        serviceTitle: 'First Clarity Conversation',
        startTime: new Date(now + 2 * 86400000),
        endTime: new Date(now + 2 * 86400000 + 60 * 60000),
        durationMin: 60,
        status: 'scheduled',
        meetingLink: 'https://meet.unfazed.in/dr-sharma-meera',
        feeInr: 1800,
      },
    ]);

    await SessionNote.insertMany([
      {
        therapist_id: therapist._id,
        client_id: clients[0]._id,
        type: 'private',
        format: 'soap',
        title: 'Session #4 — Clinical Formulation (Private)',
        content: 'Client showed noticeable somatic relief when naming perfectionism triggers. Monitor sleep hygiene next week.',
        structuredFields: {
          subjective: 'Reported lower afternoon anxiety after practicing 4-7-8 breathing before standups.',
          objective: 'Calm affect, steady speech cadence, engaged eye contact.',
          assessment: 'Moving from avoidance toward values-aligned boundary setting.',
          plan: 'Continue ACT defusion worksheet; review boundaries with engineering lead.',
        },
      },
      {
        therapist_id: therapist._id,
        client_id: clients[0]._id,
        type: 'shared',
        format: 'freeform',
        title: 'Your Takeaways from Session #4',
        content: 'Between now and next Thursday, try the "5 PM shutdown ritual": write tomorrow\'s top two tasks on paper, close the laptop, and take a 10-minute walk without podcasts.',
      },
    ]);

    await Payment.insertMany([
      {
        therapist_id: therapist._id,
        client_id: clients[0]._id,
        amount: 1800,
        platform_fee: 36,
        gst_amount: 0,
        net_amount: 1764,
        gateway_order_id: 'order_seed_1001',
        gateway_transaction_id: 'pay_seed_1001',
        invoiceNumber: 'UNF-2026-00101',
        status: 'paid',
        paidAt: new Date(now - 25 * 86400000),
      },
      {
        therapist_id: therapist._id,
        client_id: clients[1]._id,
        amount: 4800,
        platform_fee: 96,
        gst_amount: 0,
        net_amount: 4704,
        gateway_order_id: 'order_seed_1002',
        gateway_transaction_id: 'pay_seed_1002',
        invoiceNumber: 'UNF-2026-00102',
        status: 'paid',
        paidAt: new Date(now - 7 * 86400000),
      },
    ]);

    await Lead.insertMany([
      {
        therapist_id: therapist._id,
        name: 'Aditi Rao',
        email: 'aditi.rao@example.in',
        phone: '+91 99001 23456',
        concern: 'Looking for bi-weekly evening slots for career transition anxiety.',
        status: 'new',
      },
    ]);
  }

  console.log('Seed completed! Demo therapist login: ananya@unfazed.in / unfazed123 (slug: dr-sharma)');
  process.exit(0);
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
