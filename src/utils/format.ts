import type { AppointmentStatus, AvailabilityWindow } from '../types/clinic';

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const STATUS_META: Record<
  AppointmentStatus,
  { label: string; textClass: string }
> = {
  pending: { label: 'Pending', textClass: 'text-amber-700 font-medium' },
  confirmed: { label: 'Confirmed', textClass: 'text-[#0F766E] font-medium' },
  completed: { label: 'Completed', textClass: 'text-[#1D4ED8] font-medium' },
  cancelled: { label: 'Cancelled', textClass: 'text-slate-500 font-medium' },
  rejected: { label: 'Rejected', textClass: 'text-red-700 font-medium' },
  no_show: { label: 'No-show', textClass: 'text-red-700 font-medium' },
};

export function formatStatusLabel(status: string): string {
  const meta = STATUS_META[status as AppointmentStatus];
  return meta ? meta.label : status.replace(/_/g, ' ');
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d, 12, 0, 0);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTime12h(hhmm: string): string {
  if (!hhmm) return '—';
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatCurrency(amount: number): string {
  const value = Math.round(Number(amount || 0));
  return `रु. ${value.toLocaleString('en-US')}`;
}

export function getTodayInputDate(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kathmandu',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === 'year')?.value;
  const m = parts.find((p) => p.type === 'month')?.value;
  const d = parts.find((p) => p.type === 'day')?.value;
  if (y && m && d) return `${y}-${m}-${d}`;
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export function summarizeWorkingDays(availability: AvailabilityWindow[]): string {
  const activeDays = Array.from(
    new Set(availability.filter((a) => a.is_available).map((a) => a.day_of_week))
  ).sort((a, b) => a - b);

  if (activeDays.length === 0) return 'Schedule by request';
  if (activeDays.length === 6 && activeDays[0] === 0 && activeDays[5] === 5) {
    return 'Sun – Fri';
  }
  if (activeDays.length === 5 && activeDays[0] === 1 && activeDays[4] === 5) {
    return 'Mon – Fri';
  }
  return activeDays.map((d) => DAY_SHORT[d]).join(', ');
}

export function getInitials(name: string): string {
  const clean = name.replace(/^Dr\.\s+/i, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
