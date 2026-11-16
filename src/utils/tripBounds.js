const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Derive the trip window from the itinerary so the dates live in one place.
 * Entries without a valid ISO date are ignored. With no usable entries the
 * window collapses to `fallback` so the app still renders.
 */
export function tripBounds(itinerary, fallback) {
  const dates = (Array.isArray(itinerary) ? itinerary : [])
    .map((day) => day?.date)
    .filter((date) => typeof date === 'string' && ISO_DATE.test(date))
    .sort();

  return {
    start: dates[0] ?? fallback,
    end: dates[dates.length - 1] ?? fallback,
  };
}
