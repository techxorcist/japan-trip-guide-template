import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { tripBounds } from '../src/utils/tripBounds.js';
import { colorForRegion, regionClasses, PALETTE } from '../src/utils/regions.js';
import { validateTripData, loadTripData } from '../scripts/validate-data.js';

const rules = [
  { match: 'Tokyo', color: 'red' },
  { match: 'Kyoto', color: 'amber' },
];

function validData() {
  return {
    trip: { name: 'Test Trip', timezone: 'Asia/Tokyo', regionColors: rules },
    itinerary: [
      { date: '2027-04-05', dayOfWeek: 'Monday', region: 'Tokyo', accommodation: 'inn', activities: [{ name: 'Arrive' }] },
      { date: '2027-04-06', dayOfWeek: 'Tuesday', region: 'Kyoto - East', accommodation: null, activities: [] },
    ],
    accommodations: [{ id: 'inn', name: 'Inn', checkIn: '2027-04-05', checkOut: '2027-04-06' }],
    briefings: {
      '2027-04-05': { title: 'Day one', behavioral: ['Be quiet on trains'], insight: 'Go early' },
      '2027-04-06': { title: 'Day two' },
    },
    guides: {},
    threads: {},
  };
}

test('tripBounds takes the earliest and latest itinerary dates regardless of order', () => {
  const bounds = tripBounds([{ date: '2027-04-07' }, { date: '2027-04-05' }, { date: '2027-04-06' }], '2000-01-01');
  assert.deepEqual(bounds, { start: '2027-04-05', end: '2027-04-07' });
});

test('tripBounds ignores null, missing and malformed dates', () => {
  const bounds = tripBounds([null, {}, { date: null }, { date: 'April 5' }, { date: '2027-04-05' }], '2000-01-01');
  assert.deepEqual(bounds, { start: '2027-04-05', end: '2027-04-05' });
});

test('tripBounds falls back when there is nothing usable', () => {
  for (const empty of [[], null, undefined, [{ date: null }]]) {
    assert.deepEqual(tripBounds(empty, '2000-01-01'), { start: '2000-01-01', end: '2000-01-01' });
  }
});

test('colorForRegion matches by prefix, case-insensitively, first rule wins', () => {
  assert.equal(colorForRegion('Tokyo - East Side', rules), 'red');
  assert.equal(colorForRegion('kyoto to Osaka', rules), 'amber');
  assert.equal(colorForRegion('Tokyo', [{ match: 'Tok', color: 'sky' }, ...rules]), 'sky');
});

test('colorForRegion falls back to slate for unknown or null input', () => {
  assert.equal(colorForRegion('Osaka', rules), 'slate');
  assert.equal(colorForRegion(null, rules), 'slate');
  assert.equal(colorForRegion('Tokyo', null), 'slate');
  assert.equal(colorForRegion('Tokyo', [null, { match: null, color: 'red' }, { match: 'Tokyo', color: 'not-a-color' }]), 'slate');
  assert.equal(regionClasses(undefined, undefined), PALETTE.slate);
});

test('validateTripData accepts well-formed data', () => {
  assert.deepEqual(validateTripData(validData()), { errors: [], warnings: [] });
});

test('validateTripData reports dangling accommodation, wrong weekday and bad timezone', () => {
  const data = validData();
  data.itinerary[0].accommodation = 'missing-hotel';
  data.itinerary[1].dayOfWeek = 'Friday';
  data.trip.timezone = 'Tokyo';
  const { errors } = validateTripData(data);
  assert.equal(errors.length, 3);
  assert.match(errors.join('\n'), /missing-hotel/);
  assert.match(errors.join('\n'), /dayOfWeek should be Tuesday/);
  assert.match(errors.join('\n'), /timezone/);
});

test('validateTripData warns about gaps, uncoloured regions and missing briefings', () => {
  const data = validData();
  data.itinerary[1] = { ...data.itinerary[1], date: '2027-04-08', dayOfWeek: 'Thursday', region: 'Nara' };
  const { errors, warnings } = validateTripData(data);
  assert.deepEqual(errors, []);
  assert.match(warnings.join('\n'), /gap after 2027-04-05/);
  assert.match(warnings.join('\n'), /"Nara" matches no trip.json colour rule/);
  assert.match(warnings.join('\n'), /no briefing for 2027-04-08/);
});

test('validateTripData survives null and empty inputs without throwing', () => {
  const { errors } = validateTripData({ trip: null, itinerary: null, accommodations: null, briefings: null, guides: null, threads: null });
  assert.ok(errors.some((e) => e.includes('itinerary.json')));
  assert.ok(errors.some((e) => e.includes('trip.json')));
  assert.ok(validateTripData({ ...validData(), itinerary: [null, { date: null }] }).errors.length > 0);
});

test('the data shipped in src/data passes validation', () => {
  const { errors } = validateTripData(loadTripData(join(import.meta.dirname, '..', 'src', 'data')));
  assert.deepEqual(errors, []);
});
