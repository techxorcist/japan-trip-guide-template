import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PALETTE, colorForRegion, DEFAULT_COLOR } from '../src/utils/regions.js';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const THREAD_SECTIONS = ['behavioral', 'practical', 'regional', 'insight', 'general'];
const LIST_SECTIONS = ['behavioral', 'practical', 'regional'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const isText = (v) => typeof v === 'string' && v.trim() !== '';
const isDate = (v) => typeof v === 'string' && ISO_DATE.test(v) && !Number.isNaN(Date.parse(v));
const weekday = (date) => WEEKDAYS[new Date(date + 'T12:00:00Z').getUTCDay()];
const nextDay = (date) => new Date(Date.parse(date) + 86400000).toISOString().slice(0, 10);

function isTimezone(tz) {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/**
 * Check the trip data files against what the app expects.
 * Errors are things that break or mislead the UI; warnings are gaps worth a look.
 */
export function validateTripData({ trip, itinerary, accommodations, briefings, guides, threads }) {
  const errors = [];
  const warnings = [];

  // trip.json
  const rules = Array.isArray(trip?.regionColors) ? trip.regionColors : [];
  if (!isText(trip?.name)) errors.push('trip.json: "name" is required');
  if (!isText(trip?.timezone) || !isTimezone(trip.timezone)) {
    errors.push(`trip.json: "timezone" must be an IANA zone, got ${JSON.stringify(trip?.timezone)}`);
  }
  if (!Array.isArray(trip?.regionColors)) errors.push('trip.json: "regionColors" must be an array');
  rules.forEach((rule, i) => {
    if (!isText(rule?.match)) errors.push(`trip.json: regionColors[${i}] needs a "match" string`);
    if (!PALETTE[rule?.color]) {
      errors.push(`trip.json: regionColors[${i}] color "${rule?.color}" is not one of ${Object.keys(PALETTE).join(', ')}`);
    }
  });

  // accommodations.json
  const stays = Array.isArray(accommodations) ? accommodations : [];
  if (!Array.isArray(accommodations)) errors.push('accommodations.json: must be an array');
  const stayIds = new Set();
  stays.forEach((stay, i) => {
    const label = `accommodations.json[${i}]`;
    if (!isText(stay?.id)) errors.push(`${label}: "id" is required`);
    else if (stayIds.has(stay.id)) errors.push(`${label}: duplicate id "${stay.id}"`);
    else stayIds.add(stay.id);
    if (!isText(stay?.name)) errors.push(`${label}: "name" is required`);
    if (!isDate(stay?.checkIn) || !isDate(stay?.checkOut)) errors.push(`${label}: checkIn/checkOut must be YYYY-MM-DD`);
    else if (stay.checkIn > stay.checkOut) errors.push(`${label}: checkIn is after checkOut`);
  });

  // itinerary.json
  const days = Array.isArray(itinerary) ? itinerary : [];
  if (days.length === 0) errors.push('itinerary.json: must be a non-empty array');
  const dayDates = new Set();
  let previous = null;
  days.forEach((day, i) => {
    const label = `itinerary.json[${i}]${isText(day?.date) ? ` (${day.date})` : ''}`;
    if (!isDate(day?.date)) {
      errors.push(`${label}: "date" must be YYYY-MM-DD`);
      return;
    }
    if (dayDates.has(day.date)) errors.push(`${label}: duplicate date`);
    dayDates.add(day.date);
    if (previous && day.date < previous) errors.push(`${label}: days are out of order`);
    else if (previous && day.date !== previous && day.date !== nextDay(previous)) {
      warnings.push(`${label}: gap after ${previous}; missing days show "no itinerary data"`);
    }
    previous = day.date;

    if (day.dayOfWeek !== weekday(day.date)) errors.push(`${label}: dayOfWeek should be ${weekday(day.date)}`);
    if (!isText(day.region)) errors.push(`${label}: "region" is required`);
    else if (colorForRegion(day.region, rules) === DEFAULT_COLOR && !rules.some((r) => r?.color === DEFAULT_COLOR)) {
      warnings.push(`${label}: region "${day.region}" matches no trip.json colour rule`);
    }
    if (day.accommodation != null && !stayIds.has(day.accommodation)) {
      errors.push(`${label}: accommodation "${day.accommodation}" is not in accommodations.json`);
    }
    if (!Array.isArray(day.activities)) errors.push(`${label}: "activities" must be an array`);
    else {
      day.activities.forEach((activity, j) => {
        if (!isText(activity?.name)) errors.push(`${label}: activities[${j}] needs a "name"`);
      });
    }
  });

  // cultural-briefings.json
  const briefingMap = briefings && typeof briefings === 'object' && !Array.isArray(briefings) ? briefings : {};
  for (const [date, briefing] of Object.entries(briefingMap)) {
    const label = `cultural-briefings.json (${date})`;
    if (!dayDates.has(date)) warnings.push(`${label}: no matching itinerary day`);
    if (!isText(briefing?.title)) errors.push(`${label}: "title" is required`);
    for (const section of LIST_SECTIONS) {
      const value = briefing?.[section];
      if (value != null && !(Array.isArray(value) && value.every(isText))) {
        errors.push(`${label}: "${section}" must be an array of strings`);
      }
    }
    if (briefing?.insight != null && !isText(briefing.insight)) errors.push(`${label}: "insight" must be a string`);
  }
  for (const date of dayDates) {
    if (!briefingMap[date]) warnings.push(`cultural-briefings.json: no briefing for ${date}`);
  }

  // guides.json
  for (const [date, guide] of Object.entries(guides ?? {})) {
    const label = `guides.json (${date})`;
    if (!dayDates.has(date)) warnings.push(`${label}: no matching itinerary day`);
    if (!isText(guide?.id) || !isText(guide?.title)) errors.push(`${label}: "id" and "title" are required`);
    if (!Array.isArray(guide?.steps) || guide.steps.length === 0) errors.push(`${label}: "steps" must be a non-empty array`);
    else if (!guide.steps.every((step) => isText(step?.id) && isText(step?.title))) {
      errors.push(`${label}: every step needs "id" and "title"`);
    }
  }

  // threads.json
  const threadIds = new Set();
  for (const [date, sections] of Object.entries(threads ?? {})) {
    if (!isDate(date)) errors.push(`threads.json: key "${date}" must be YYYY-MM-DD`);
    for (const [section, entries] of Object.entries(sections ?? {})) {
      const label = `threads.json (${date} ${section})`;
      if (!THREAD_SECTIONS.includes(section)) errors.push(`${label}: unknown section`);
      if (!Array.isArray(entries)) {
        errors.push(`${label}: must be an array`);
        continue;
      }
      for (const entry of entries) {
        if (!isText(entry?.id) || !isText(entry?.author) || !isText(entry?.content)) {
          errors.push(`${label}: entries need id, author and content`);
        } else if (threadIds.has(entry.id)) errors.push(`${label}: duplicate id "${entry.id}"`);
        else threadIds.add(entry.id);
      }
    }
  }

  return { errors, warnings };
}

function load(dataDir, name) {
  return JSON.parse(readFileSync(join(dataDir, name), 'utf-8'));
}

export function loadTripData(dataDir) {
  return {
    trip: load(dataDir, 'trip.json'),
    itinerary: load(dataDir, 'itinerary.json'),
    accommodations: load(dataDir, 'accommodations.json'),
    briefings: load(dataDir, 'cultural-briefings.json'),
    guides: load(dataDir, 'guides.json'),
    threads: load(dataDir, 'threads.json'),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dataDir = join(import.meta.dirname, '..', 'src', 'data');
  const { errors, warnings } = validateTripData(loadTripData(dataDir));
  for (const warning of warnings) console.warn(`warning: ${warning}`);
  for (const error of errors) console.error(`error: ${error}`);
  console.log(`${errors.length} error(s), ${warnings.length} warning(s)`);
  process.exit(errors.length > 0 ? 1 : 0);
}
