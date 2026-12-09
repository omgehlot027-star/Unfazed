const nodemailer = require('nodemailer');

const notificationLog = [];

function getMailTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

/**
 * Event-driven NotificationService.
 * Stubs WhatsApp Business API via structured queue/logs (per PDF Module 6)
 * and dispatches real emails via Nodemailer when SMTP env vars are configured.
 */
async function emitDomainEvent(eventType, payload) {
  const entry = {
    id: `ntf_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    eventType,
    channel: ['whatsapp_stub', 'email'],
    recipient: payload.recipientEmail || payload.recipientPhone || 'unknown',
    summary: buildMessageSummary(eventType, payload),
    payload,
    status: 'queued',
    createdAt: new Date().toISOString(),
  };

  notificationLog.unshift(entry);
  if (notificationLog.length > 100) notificationLog.pop();

  console.log(`[NotificationService][WhatsApp Stub] ${eventType} -> ${entry.summary}`);

  const transporter = getMailTransporter();
  if (transporter && payload.recipientEmail) {
    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || 'care@unfazed.in',
        to: payload.recipientEmail,
        subject: `Unfazed • ${formatSubject(eventType)}`,
        text: entry.summary,
      });
      entry.status = 'sent_email_and_whatsapp_stub';
    } catch (err) {
      console.warn('[NotificationService][Email fallback log]', err.message);
      entry.status = 'stubbed_only';
    }
  } else {
    entry.status = 'stubbed_logged';
  }

  return entry;
}

function formatSubject(eventType) {
  const map = {
    BOOKING_CONFIRMED: 'Session Booking Confirmed',
    PAYMENT_RECEIVED: 'Payment Receipt & GST Invoice',
    REMINDER_24H: '24-Hour Session Reminder',
    POST_SESSION_FOLLOWUP: 'Post-Session Reflection & Shared Notes',
    WAITLIST_OPENED: 'A Therapy Slot Opened Up',
  };
  return map[eventType] || 'Practice Update';
}

function buildMessageSummary(eventType, payload) {
  switch (eventType) {
    case 'BOOKING_CONFIRMED':
      return `Hi ${payload.clientName}, your session with ${payload.therapistName} is confirmed for ${payload.timeLabel}.`;
    case 'PAYMENT_RECEIVED':
      return `Payment of INR ${payload.amount} received for ${payload.therapistName}. Invoice ${payload.invoiceNumber} is ready.`;
    case 'REMINDER_24H':
      return `Gentle reminder: your session with ${payload.therapistName} is in 24 hours (${payload.timeLabel}).`;
    case 'POST_SESSION_FOLLOWUP':
      return `${payload.therapistName} shared a reflection note from your recent session.`;
    case 'WAITLIST_OPENED':
      return `Good news! A slot opened with ${payload.therapistName} on ${payload.timeLabel}.`;
    default:
      return `Event ${eventType} triggered for ${payload.clientName || 'client'}.`;
  }
}

function getRecentNotifications() {
  return notificationLog;
}

module.exports = {
  emitDomainEvent,
  getRecentNotifications,
};
