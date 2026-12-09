import React, { createContext, useContext, useState } from 'react';
import {
  DEMO_CLIENTS,
  DEMO_SESSIONS,
  DEMO_NOTES,
  DEMO_PAYMENTS,
  DEMO_CHAT_MESSAGES,
} from '../utils/demoData';

const PracticeContext = createContext(null);

const INITIAL_NOTIFICATIONS = [
  {
    id: 'ev1',
    type: 'BOOKING_CONFIRMED',
    channel: 'WhatsApp & Email',
    text: 'Confirmed session for Meera Nair (First Clarity Conversation).',
    time: '14 mins ago',
  },
  {
    id: 'ev2',
    type: 'PAYMENT_RECEIVED',
    channel: 'Razorpay Payment',
    text: 'Invoice UNF-2026-00142 paid (₹1,600) by Rohan Kulkarni.',
    time: '3 days ago',
  },
  {
    id: 'ev3',
    type: 'POST_SESSION_FOLLOWUP',
    channel: 'Client Portal',
    text: 'Shared takeaway note delivered to Rohan Kulkarni.',
    time: '3 days ago',
  },
];

const INITIAL_WEEKLY = [
  { dayOfWeek: 1, enabled: true, startTime: '10:00', endTime: '18:00' },
  { dayOfWeek: 2, enabled: true, startTime: '10:00', endTime: '18:00' },
  { dayOfWeek: 3, enabled: true, startTime: '10:00', endTime: '18:00' },
  { dayOfWeek: 4, enabled: true, startTime: '10:00', endTime: '18:00' },
  { dayOfWeek: 5, enabled: true, startTime: '10:00', endTime: '17:00' },
  { dayOfWeek: 6, enabled: true, startTime: '10:00', endTime: '14:00' },
  { dayOfWeek: 0, enabled: false, startTime: '10:00', endTime: '14:00' },
];

export function PracticeProvider({ children }) {
  const [clients, setClients] = useState(DEMO_CLIENTS);
  const [sessions, setSessions] = useState(DEMO_SESSIONS);
  const [notes, setNotes] = useState(DEMO_NOTES);
  const [payments, setPayments] = useState(DEMO_PAYMENTS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [bookedSlotIsos, setBookedSlotIsos] = useState([]);
  const [waitlist, setWaitlist] = useState([]);
  const [weeklyAvailability, setWeeklyAvailability] = useState(INITIAL_WEEKLY);
  const [bufferMinutes, setBufferMinutes] = useState(15);
  const [defaultDuration, setDefaultDuration] = useState(60);
  const [messagesByRoom, setMessagesByRoom] = useState({
    'dr-sharma-cli_1': DEMO_CHAT_MESSAGES,
  });
  const [toasts, setToasts] = useState([]);

  function notify(text) {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }

  function pushEvent(type, channel, text) {
    setNotifications((prev) => [
      {
        id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        type,
        channel,
        text,
        time: 'Just now',
      },
      ...prev,
    ]);
  }

  function bookSession({
    clientName,
    clientEmail,
    clientPhone,
    startIso,
    durationMin,
    serviceTitle,
    amountInr,
    paymentMeta,
    platformFeePercent = 2,
  }) {
    const existingClient = clients.find(
      (c) => c.email.toLowerCase() === (clientEmail || '').toLowerCase()
    );
    const clientId = existingClient?._id || `cli_${Date.now()}`;

    if (!existingClient) {
      const newCli = {
        _id: clientId,
        name: clientName || 'New Client',
        email: clientEmail || 'client@example.in',
        phone: clientPhone || '',
        timezone: 'Asia/Kolkata',
        status: 'onboarding',
        tags: ['New Booking'],
        lastSessionAt: null,
        consent: { accepted: false },
        intake: {},
      };
      setClients((prev) => [newCli, ...prev]);
    }

    const start = new Date(startIso);
    const newSession = {
      _id: `ses_${Date.now()}`,
      client_id: {
        _id: clientId,
        name: existingClient?.name || clientName,
        email: existingClient?.email || clientEmail,
      },
      serviceTitle,
      startTime: startIso,
      endTime: new Date(start.getTime() + durationMin * 60000).toISOString(),
      durationMin,
      status: 'scheduled',
      meetingLink: `https://meet.unfazed.in/dr-sharma-${clientId.slice(-4)}`,
      feeInr: amountInr,
    };

    setSessions((prev) => [newSession, ...prev]);
    setBookedSlotIsos((prev) => [...prev, startIso]);

    if (paymentMeta) {
      const fee = Math.round((amountInr * platformFeePercent) / 100);
      const newPay = {
        _id: `pay_${Date.now()}`,
        client_id: {
          _id: clientId,
          name: existingClient?.name || clientName,
          email: existingClient?.email || clientEmail,
        },
        amount: amountInr,
        platform_fee: fee,
        net_amount: amountInr - fee,
        invoiceNumber: paymentMeta.invoiceNumber,
        gateway_transaction_id: paymentMeta.gateway_transaction_id,
        status: 'paid',
        paidAt: paymentMeta.paidAt,
      };
      setPayments((prev) => [newPay, ...prev]);
      pushEvent(
        'PAYMENT_RECEIVED',
        'Razorpay Webhook',
        `Invoice ${paymentMeta.invoiceNumber} paid (₹${amountInr}) by ${clientName}.`
      );
    }

    pushEvent(
      'BOOKING_CONFIRMED',
      'WhatsApp & Email',
      `Confirmed ${serviceTitle} for ${clientName}.`
    );
    notify(`Session booked & GST invoice ${paymentMeta?.invoiceNumber || ''} generated!`);
  }

  function addClient(clientInput) {
    const created = {
      _id: `cli_${Date.now()}`,
      name: clientInput.name,
      email: clientInput.email,
      phone: clientInput.phone,
      timezone: 'Asia/Kolkata',
      status: 'onboarding',
      tags: (clientInput.tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      consent: { accepted: false },
      intake: {},
      lastSessionAt: null,
    };
    setClients((prev) => [created, ...prev]);
    pushEvent('CLIENT_ADDED', 'Therapist CRM', `Added ${created.name} to onboarding queue.`);
    notify(`${created.name} added to your client list.`);
    return created;
  }

  function saveIntakeAndConsent(clientId, intake, consentAccepted) {
    const timestamp = new Date().toISOString();
    setClients((prev) =>
      prev.map((c) =>
        c._id === clientId
          ? {
              ...c,
              status: consentAccepted ? 'active' : c.status,
              intake: { ...c.intake, ...intake },
              consent: {
                accepted: consentAccepted,
                timestamp,
                version: 'v1.0-india-dpdp',
              },
            }
          : c
      )
    );
    pushEvent(
      'CONSENT_RECORDED',
      'DPDP Audit Trail',
      `Intake & digital consent signed at ${new Date(timestamp).toLocaleTimeString('en-IN')}.`
    );
    notify('Intake & digital consent recorded with auditable timestamp.');
    return timestamp;
  }

  function addNote(noteInput) {
    const clientObj = clients.find((c) => c._id === noteInput.clientId);
    const created = {
      _id: `note_${Date.now()}`,
      client_id: { _id: noteInput.clientId, name: clientObj?.name || 'Client' },
      type: noteInput.type,
      format: noteInput.format,
      title:
        noteInput.title ||
        (noteInput.type === 'private' ? 'Private Clinical Note' : 'Shared Session Takeaway'),
      content: noteInput.content,
      structuredFields: noteInput.structuredFields,
      createdAt: new Date().toISOString(),
    };
    setNotes((prev) => [created, ...prev]);

    if (created.type === 'shared') {
      pushEvent(
        'POST_SESSION_FOLLOWUP',
        'NotificationService',
        `Shared takeaway "${created.title}" published to ${clientObj?.name || 'client'}'s Portal.`
      );
      notify('Shared takeaway published to Client Portal.');
    } else {
      notify('Private clinical note encrypted & hidden from Client Portal.');
    }
    return created;
  }

  function updateSessionStatus(sessionId, status) {
    setSessions((prev) =>
      prev.map((s) => (s._id === sessionId ? { ...s, status } : s))
    );
    notify(`Session marked as ${status.replace('_', ' ')}.`);
  }

  function joinWaitlist(dateLabel, email = 'client@example.in') {
    setWaitlist((prev) => [...prev, { id: `wl_${Date.now()}`, dateLabel, email }]);
    pushEvent(
      'WAITLIST_JOINED',
      'Waitlist Notification',
      `Waitlist request queued for ${dateLabel} (${email}).`
    );
    notify(`Joined waitlist for ${dateLabel}. We will notify you when a slot opens.`);
  }

  function appendChatMessage(roomId, msg) {
    setMessagesByRoom((prev) => {
      const current = prev[roomId] || DEMO_CHAT_MESSAGES;
      if (current.some((m) => m.id === msg.id)) return prev;
      return { ...prev, [roomId]: [...current, msg] };
    });
  }

  function resetDemoData() {
    setClients(DEMO_CLIENTS);
    setSessions(DEMO_SESSIONS);
    setNotes(DEMO_NOTES);
    setPayments(DEMO_PAYMENTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setBookedSlotIsos([]);
    setWaitlist([]);
    setWeeklyAvailability(INITIAL_WEEKLY);
    setBufferMinutes(15);
    setDefaultDuration(60);
    setMessagesByRoom({ 'dr-sharma-cli_1': DEMO_CHAT_MESSAGES });
    notify('Sandbox data restored to initial state.');
  }

  return (
    <PracticeContext.Provider
      value={{
        clients,
        sessions,
        notes,
        payments,
        notifications,
        bookedSlotIsos,
        waitlist,
        weeklyAvailability,
        setWeeklyAvailability,
        bufferMinutes,
        setBufferMinutes,
        defaultDuration,
        setDefaultDuration,
        messagesByRoom,
        toasts,
        notify,
        pushEvent,
        bookSession,
        addClient,
        saveIntakeAndConsent,
        addNote,
        updateSessionStatus,
        joinWaitlist,
        appendChatMessage,
        resetDemoData,
      }}
    >
      {children}
    </PracticeContext.Provider>
  );
}

export function usePractice() {
  return useContext(PracticeContext);
}
