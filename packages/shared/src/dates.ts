/** First Monday of the plan (WP01). */
export const START = "2026-11-09";
export const TOTAL_WEEKS = 40;

const DAY = 86_400_000;
const pad = (n: number) => String(n).padStart(2, "0");

/** Parse `YYYY-MM-DD` as a local date at midnight. */
export const parseISODate = (s: string): Date => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const toISODate = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const todayISO = (now = new Date()): string => toISODate(now);

export const addDays = (iso: string, n: number): string => {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + n);
  return toISODate(d);
};

export const daysBetween = (fromISO: string, toISO: string): number =>
  Math.round((parseISODate(toISO).getTime() - parseISODate(fromISO).getTime()) / DAY);

export const weekStart = (week: number): string => addDays(START, (week - 1) * 7);
export const weekEnd = (week: number): string => addDays(START, (week - 1) * 7 + 6);

/** Calendar week of the plan that contains `iso`; < 1 before departure, > 40 after arrival. */
export const weekOf = (iso: string): number => Math.floor(daysBetween(START, iso) / 7) + 1;

/** `11.9` style short date. */
export const shortDate = (iso: string): string => {
  const d = parseISODate(iso);
  return `${d.getMonth() + 1}.${d.getDate()}`;
};

/** `11 月 9 日` style date. */
export const longDate = (iso: string): string => {
  const d = parseISODate(iso);
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日`;
};

export const isISODate = (s: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(s) && toISODate(parseISODate(s)) === s;
