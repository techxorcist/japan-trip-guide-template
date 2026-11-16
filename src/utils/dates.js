import itinerary from '../data/itinerary.json';
import trip from '../data/trip.json';
import { tripBounds } from './tripBounds.js';

const TRIP_TIMEZONE = trip.timezone || 'Asia/Tokyo';
const { start: TRIP_START, end: TRIP_END } = tripBounds(itinerary, toISODate(new Date()));

export function getTripDates() {
  const dates = [];
  const start = new Date(TRIP_START + 'T00:00:00');
  const end = new Date(TRIP_END + 'T00:00:00');
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    dates.push(toISODate(d));
  }
  return dates;
}

export function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayISO() {
  const now = new Date();
  const local = new Date(now.toLocaleString('en-US', { timeZone: TRIP_TIMEZONE }));
  return toISODate(local);
}

export function getTripDayNumber(dateStr) {
  const start = new Date(TRIP_START + 'T00:00:00');
  const current = new Date(dateStr + 'T00:00:00');
  const diff = Math.round((current - start) / (1000 * 60 * 60 * 24));
  return diff + 1;
}

export function isWithinTrip(dateStr) {
  return dateStr >= TRIP_START && dateStr <= TRIP_END;
}

const localeMap = { ja: 'ja-JP', 'zh-TW': 'zh-TW' };
function toDateLocale(locale) {
  return localeMap[locale] || locale || undefined;
}

export function formatDateShort(dateStr, locale) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString(toDateLocale(locale), { month: 'short', day: 'numeric' });
}

export function formatDateFull(dateStr, locale) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString(toDateLocale(locale), { weekday: 'long', month: 'long', day: 'numeric' });
}

export function getDayOfWeek(dateStr, locale) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString(toDateLocale(locale), { weekday: 'short' });
}

export function formatMonthYear(dateStr, locale) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString(toDateLocale(locale), { month: 'long', year: 'numeric' });
}

export { TRIP_START, TRIP_END, TRIP_TIMEZONE };
