// Tailwind only emits classes it finds as complete strings in source, so the
// palette is spelled out here and trip.json picks entries by name.
export const PALETTE = {
  slate: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
  sky: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200',
  red: 'bg-red-50 text-red-800 dark:bg-red-900/40 dark:text-red-200',
  amber: 'bg-amber-50 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  emerald: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
  violet: 'bg-violet-50 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200',
  orange: 'bg-orange-50 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200',
  teal: 'bg-teal-50 text-teal-800 dark:bg-teal-900/40 dark:text-teal-200',
  cyan: 'bg-cyan-50 text-cyan-800 dark:bg-cyan-900/40 dark:text-cyan-200',
  rose: 'bg-rose-50 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
  indigo: 'bg-indigo-50 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
  lime: 'bg-lime-50 text-lime-800 dark:bg-lime-900/40 dark:text-lime-200',
};

export const DEFAULT_COLOR = 'slate';

/**
 * Pick a palette name for a region. Rules are `{ match, color }` pairs checked
 * in order; a rule applies when the region starts with `match` (case
 * insensitive), so "Kyoto" covers "Kyoto - Arashiyama" and "Kyoto to Osaka".
 */
export function colorForRegion(region, rules) {
  if (typeof region !== 'string' || !Array.isArray(rules)) return DEFAULT_COLOR;
  const name = region.trim().toLowerCase();

  for (const rule of rules) {
    const match = typeof rule?.match === 'string' ? rule.match.trim().toLowerCase() : '';
    if (match && name.startsWith(match) && PALETTE[rule.color]) return rule.color;
  }
  return DEFAULT_COLOR;
}

export function regionClasses(region, rules) {
  return PALETTE[colorForRegion(region, rules)];
}
