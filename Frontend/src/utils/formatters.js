import { formatInTimeZone } from 'date-fns-tz';

export function formatInr(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

export function formatSlotInTimezone(isoString, timezone = 'Asia/Kolkata') {
  try {
    return formatInTimeZone(new Date(isoString), timezone, 'h:mm a');
  } catch {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}

export function formatDateShort(dateInput, timezone = 'Asia/Kolkata') {
  if (!dateInput) return '—';
  try {
    return formatInTimeZone(new Date(dateInput), timezone, 'dd MMM yyyy');
  } catch {
    return new Date(dateInput).toLocaleDateString('en-IN');
  }
}

export function formatDateTimeLabel(dateInput, timezone = 'Asia/Kolkata') {
  if (!dateInput) return '—';
  try {
    return formatInTimeZone(new Date(dateInput), timezone, 'EEE, dd MMM • h:mm a');
  } catch {
    return new Date(dateInput).toLocaleString('en-IN');
  }
}
