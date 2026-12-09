export const DEMO_TIERS = [
  {
    tierKey: 'starter',
    displayName: 'Starter',
    tagline: 'For newly independent therapists launching their branded link',
    monthlyPriceInr: 0,
    platformFeePercent: 4,
    caps: { activeClients: 8, monthlyInvoices: 25 },
    features: {
      basicProfile: true,
      clientCapUnlimited: false,
      soapNotes: false,
      dapNotes: false,
      advancedAnalytics: false,
      packagesBilling: true,
      waitlistAutoNotify: false,
      dynamicIntakeBuilder: false,
    },
  },
  {
    tierKey: 'growth',
    displayName: 'Growth',
    tagline: 'For steady private practices with structured notes & packages',
    monthlyPriceInr: 1499,
    platformFeePercent: 2,
    caps: { activeClients: 40, monthlyInvoices: 150 },
    features: {
      basicProfile: true,
      clientCapUnlimited: false,
      soapNotes: true,
      dapNotes: true,
      advancedAnalytics: false,
      packagesBilling: true,
      waitlistAutoNotify: true,
      dynamicIntakeBuilder: false,
    },
  },
  {
    tierKey: 'practice',
    displayName: 'Practice',
    tagline: 'Full clinical suite with unlimited clients & revenue analytics',
    monthlyPriceInr: 2999,
    platformFeePercent: 1,
    caps: { activeClients: -1, monthlyInvoices: -1 },
    features: {
      basicProfile: true,
      clientCapUnlimited: true,
      soapNotes: true,
      dapNotes: true,
      advancedAnalytics: true,
      packagesBilling: true,
      waitlistAutoNotify: true,
      dynamicIntakeBuilder: true,
    },
  },
];

export const DEMO_THERAPIST = {
  _id: 'demo_therapist_sharma',
  name: 'Dr. Ananya Sharma',
  email: 'ananya@unfazed.in',
  slug: 'dr-sharma',
  credentials: 'M.Phil Clinical Psychology • RCI #A78412',
  headline: 'Warm, trauma-informed therapy for high-performing minds and gentle souls.',
  bio: 'Over 8 years supporting young adults, founders, and creatives in Bengaluru and online across India. My room—virtual or in Indiranagar—is a quiet place where you do not have to perform competence. I blend Acceptance & Commitment Therapy (ACT), CBT, and somatic grounding.',
  city: 'Indiranagar, Bengaluru',
  specializations: [
    'Burnout & Work Anxiety',
    'Relational Patterns',
    'Grief & Transitions',
    'Perfectionism',
  ],
  languages: ['English', 'Hindi', 'Kannada'],
  yearsExperience: 8,
  sessionFeeInr: 1800,
  subscriptionTier: 'growth',
  services: [
    {
      _id: 'svc_1',
      title: 'First Clarity Conversation',
      durationMin: 60,
      priceInr: 1800,
      mode: 'Video',
      description: 'An unhurried 60-minute intake session to map what feels heavy and chart next steps.',
    },
    {
      _id: 'svc_2',
      title: 'Ongoing Individual Therapy',
      durationMin: 45,
      priceInr: 1600,
      mode: 'Hybrid',
      description: 'Weekly or bi-weekly sessions tailored to nervous-system regulation and cognitive clarity.',
    },
    {
      _id: 'svc_3',
      title: 'Deep-Dive Relational Session',
      durationMin: 90,
      priceInr: 2800,
      mode: 'In-Person',
      description: 'Extended 90-minute dialogue in Indiranagar or via encrypted video.',
    },
  ],
};

export const DEMO_PACKAGES = [
  {
    _id: 'pkg_3',
    title: '3-Session Grounding Pack',
    description: 'Ideal for short-term clarity around a career move or life transition.',
    sessionCount: 3,
    totalAmount: 4800,
    perSessionRate: 1600,
    validityDays: 60,
  },
  {
    _id: 'pkg_6',
    title: '6-Session Continuity Pack',
    description: 'Consistent bi-weekly rhythm with priority slot access and shared workbooks.',
    sessionCount: 6,
    totalAmount: 9000,
    perSessionRate: 1500,
    validityDays: 120,
  },
];

export const DEMO_CLIENTS = [
  {
    _id: 'cli_1',
    name: 'Rohan Kulkarni',
    email: 'rohan.k@example.in',
    phone: '+91 98201 44120',
    timezone: 'Asia/Kolkata',
    status: 'active',
    tags: ['Burnout', 'ACT', 'Weekly'],
    lastSessionAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    consent: { accepted: true, timestamp: new Date(Date.now() - 32 * 86400000).toISOString(), version: 'v1.0-india-dpdp' },
    intake: {
      age: 29,
      city: 'Mumbai',
      presentingConcern: 'Chronic Sunday dread and difficulty switching off after late standups.',
      goals: 'Establish sustainable work boundaries without guilt.',
    },
  },
  {
    _id: 'cli_2',
    name: 'Meera Nair',
    email: 'meera.nair@example.in',
    phone: '+91 97402 18890',
    timezone: 'Asia/Kolkata',
    status: 'active',
    tags: ['Relationships', 'Bi-weekly'],
    lastSessionAt: new Date(Date.now() - 8 * 86400000).toISOString(),
    consent: { accepted: true, timestamp: new Date(Date.now() - 48 * 86400000).toISOString(), version: 'v1.0-india-dpdp' },
    intake: {
      age: 33,
      city: 'Bengaluru',
      presentingConcern: 'Navigating family expectations while building an independent life.',
      goals: 'Speak calmly during conflict with parents without shutting down.',
    },
  },
  {
    _id: 'cli_3',
    name: 'Kabir Malhotra',
    email: 'kabir.m@example.in',
    phone: '+91 98111 73210',
    timezone: 'Europe/London',
    status: 'onboarding',
    tags: ['Sleep', 'Intake Pending'],
    lastSessionAt: null,
    consent: { accepted: false },
    intake: {},
  },
  {
    _id: 'cli_4',
    name: 'Diya Deshmukh',
    email: 'diya.d@example.in',
    phone: '+91 98450 22918',
    timezone: 'Asia/Kolkata',
    status: 'active',
    tags: ['Grief', 'Somatic'],
    lastSessionAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    consent: { accepted: true, timestamp: new Date(Date.now() - 18 * 86400000).toISOString(), version: 'v1.0-india-dpdp' },
    intake: {
      age: 26,
      city: 'Pune',
      presentingConcern: 'Processing bereavement after losing a grandparent.',
      goals: 'Make space for grief without feeling overwhelmed at work.',
    },
  },
];

const tomorrow = new Date(Date.now() + 86400000);
tomorrow.setHours(11, 0, 0, 0);

const dayAfter = new Date(Date.now() + 2 * 86400000);
dayAfter.setHours(16, 30, 0, 0);

export const DEMO_SESSIONS = [
  {
    _id: 'ses_1',
    client_id: { _id: 'cli_1', name: 'Rohan Kulkarni', email: 'rohan.k@example.in' },
    serviceTitle: 'Ongoing Individual Therapy',
    startTime: tomorrow.toISOString(),
    endTime: new Date(tomorrow.getTime() + 45 * 60000).toISOString(),
    durationMin: 45,
    status: 'scheduled',
    meetingLink: 'https://meet.unfazed.in/dr-sharma-rohan',
    feeInr: 1600,
  },
  {
    _id: 'ses_2',
    client_id: { _id: 'cli_2', name: 'Meera Nair', email: 'meera.nair@example.in' },
    serviceTitle: 'First Clarity Conversation',
    startTime: dayAfter.toISOString(),
    endTime: new Date(dayAfter.getTime() + 60 * 60000).toISOString(),
    durationMin: 60,
    status: 'scheduled',
    meetingLink: 'https://meet.unfazed.in/dr-sharma-meera',
    feeInr: 1800,
  },
  {
    _id: 'ses_3',
    client_id: { _id: 'cli_4', name: 'Diya Deshmukh', email: 'diya.d@example.in' },
    serviceTitle: 'Ongoing Individual Therapy',
    startTime: new Date(Date.now() - 5 * 86400000).toISOString(),
    endTime: new Date(Date.now() - 5 * 86400000 + 45 * 60000).toISOString(),
    durationMin: 45,
    status: 'completed',
    feeInr: 1600,
  },
];

export const DEMO_NOTES = [
  {
    _id: 'note_1',
    client_id: { _id: 'cli_1', name: 'Rohan Kulkarni' },
    type: 'private',
    format: 'soap',
    title: 'Session #4 — Clinical Formulation',
    content:
      'Client showed noticeable somatic relief when naming perfectionism triggers. Watch for subtle sleep debt patterns over the next sprint.',
    structuredFields: {
      subjective: 'Reported lower afternoon anxiety after practicing 4-7-8 breathing before standups.',
      objective: 'Calm affect, steady cadence, engaged eye contact throughout.',
      assessment: 'Shifting from avoidance toward values-aligned boundary setting.',
      plan: 'Continue ACT defusion journal; review boundary script before Friday.',
    },
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    _id: 'note_2',
    client_id: { _id: 'cli_1', name: 'Rohan Kulkarni' },
    type: 'shared',
    format: 'freeform',
    title: 'Your Gentle Practice for This Week',
    content:
      'Try the "5:30 PM Shutdown Ritual": jot down tomorrow\'s top two priorities on a sticky note, close your laptop lid, and take a 10-minute walk without podcasts or Slack.',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    _id: 'note_3',
    client_id: { _id: 'cli_2', name: 'Meera Nair' },
    type: 'shared',
    format: 'freeform',
    title: 'Reflection Prompt — Family Conversations',
    content:
      'Notice the difference between explaining your choice once vs. convincing someone to agree with it. Write down one sentence that feels respectful to both you and your parents.',
    createdAt: new Date(Date.now() - 8 * 86400000).toISOString(),
  },
];

export const DEMO_PAYMENTS = [
  {
    _id: 'pay_1',
    client_id: { _id: 'cli_1', name: 'Rohan Kulkarni', email: 'rohan.k@example.in' },
    amount: 1600,
    platform_fee: 32,
    net_amount: 1568,
    invoiceNumber: 'UNF-2026-00142',
    gateway_transaction_id: 'pay_RzpTest981A',
    status: 'paid',
    paidAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    _id: 'pay_2',
    client_id: { _id: 'cli_2', name: 'Meera Nair', email: 'meera.nair@example.in' },
    amount: 4800,
    platform_fee: 96,
    net_amount: 4704,
    invoiceNumber: 'UNF-2026-00139',
    gateway_transaction_id: 'pay_RzpTest774B',
    status: 'paid',
    paidAt: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
];

export const DEMO_ANALYTICS = {
  summary: {
    totalRevenueInr: 74200,
    activeClients: 14,
    totalSessions: 46,
    completedSessions: 42,
    noShowRate: 4.3,
  },
  revenueTrend: [
    { label: 'Jul 2026', grossInr: 42400, netInr: 41552, transactions: 24 },
    { label: 'Aug 2026', grossInr: 49800, netInr: 48804, transactions: 28 },
    { label: 'Sep 2026', grossInr: 55200, netInr: 54096, transactions: 31 },
    { label: 'Oct 2026', grossInr: 61600, netInr: 60368, transactions: 35 },
    { label: 'Nov 2026', grossInr: 68400, netInr: 67032, transactions: 38 },
    { label: 'Dec 2026', grossInr: 74200, netInr: 72716, transactions: 42 },
  ],
};

export const DEMO_CHAT_MESSAGES = [
  {
    id: 'm1',
    senderRole: 'therapist',
    senderName: 'Dr. Ananya Sharma',
    text: 'Hi Rohan — I have shared a short reflection prompt from our Thursday session inside your Shared Notes tab.',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    readBy: ['therapist', 'client'],
  },
  {
    id: 'm2',
    senderRole: 'client',
    senderName: 'Rohan Kulkarni',
    text: 'Thank you Dr. Sharma! Tried the 5:30 PM shutdown note yesterday and actually slept before midnight.',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    readBy: ['therapist', 'client'],
  },
];
