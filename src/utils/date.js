// Simple, stable date/time helpers using ISO-like strings.
// Dates: YYYY-MM-DD. Times: HH:mm. All guarded against invalid input.

function pad2(n) {
  const num = Number(n);
  const safe = Number.isFinite(num) ? num : 0;
  return safe < 10 ? `0${safe}` : `${safe}`;
}

// Returns YYYY-MM-DD for a given Date (defaults to now).
export function toDateKey(dateObj) {
  const d = dateObj instanceof Date && !isNaN(dateObj.getTime()) ? dateObj : new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

// Returns HH:mm for a given Date (defaults to now).
export function toTimeString(dateObj) {
  const d = dateObj instanceof Date && !isNaN(dateObj.getTime()) ? dateObj : new Date();
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

export function todayKey() {
  return toDateKey(new Date());
}

export function nowTime() {
  return toTimeString(new Date());
}

// Validate a YYYY-MM-DD string.
export function isValidDateKey(value) {
  if (typeof value !== 'string') return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!m) return false;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  if (year < 1970 || year > 3000) return false;
  return true;
}

// Validate an HH:mm string.
export function isValidTime(value) {
  if (typeof value !== 'string') return false;
  const m = /^(\d{2}):(\d{2})$/.exec(value.trim());
  if (!m) return false;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h >= 0 && h <= 23 && min >= 0 && min <= 59;
}

// Parse a date key into a Date at local midnight. Returns null if invalid.
export function dateKeyToDate(value) {
  if (!isValidDateKey(value)) return null;
  const [y, mo, d] = value.split('-').map((x) => Number(x));
  const parsed = new Date(y, mo - 1, d);
  return isNaN(parsed.getTime()) ? null : parsed;
}

// Friendly display like "Fri, Jul 3, 2026". Falls back safely.
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function formatDateLabel(value) {
  const d = dateKeyToDate(value);
  if (!d) return typeof value === 'string' ? value : 'Unknown date';
  return `${WEEKDAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

// Short label like "Jul 3".
export function formatShortDate(value) {
  const d = dateKeyToDate(value);
  if (!d) return typeof value === 'string' ? value : '—';
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

// Returns a date key N days before today.
export function daysAgoKey(n) {
  const d = new Date();
  d.setDate(d.getDate() - Math.max(0, Number(n) || 0));
  return toDateKey(d);
}

// Difference in days between two date keys (a - b). Returns 0 if invalid.
export function diffDays(aKey, bKey) {
  const a = dateKeyToDate(aKey);
  const b = dateKeyToDate(bKey);
  if (!a || !b) return 0;
  const ms = a.getTime() - b.getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

// Current hour (0-23) for reminder logic.
export function currentHour() {
  return new Date().getHours();
}

export function isToday(value) {
  return value === todayKey();
}
