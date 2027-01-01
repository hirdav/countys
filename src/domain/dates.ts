import type { DayKey } from './types';

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

export const WEEKDAYS = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
] as const;

const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

/** The local calendar day a moment falls on. */
export function dayKey(date: Date): DayKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parts(key: DayKey): [number, number, number] {
  const [y, m, d] = key.split('-').map(Number);
  return [y, m - 1, d];
}

/** Day arithmetic is done in UTC so daylight-saving changes can never skip or repeat a day. */
function toUtc(key: DayKey): number {
  const [y, m, d] = parts(key);
  return Date.UTC(y, m, d);
}

function fromUtc(ms: number): DayKey {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

const DAY_MS = 86_400_000;

export function addDays(key: DayKey, amount: number): DayKey {
  return fromUtc(toUtc(key) + amount * DAY_MS);
}

/** Whole days from `a` to `b`; positive when `b` is later. */
export function daysBetween(a: DayKey, b: DayKey): number {
  return Math.round((toUtc(b) - toUtc(a)) / DAY_MS);
}

/** 0 = Sunday … 6 = Saturday. */
export function weekdayOf(key: DayKey): number {
  return new Date(toUtc(key)).getUTCDay();
}

export function dayOfMonth(key: DayKey): number {
  return parts(key)[2];
}

/** `01 JAN 2027`, the way a library date stamp prints it. */
export function stampDate(key: DayKey): string {
  const [y, m, d] = parts(key);
  return `${pad(d)} ${MONTHS[m].slice(0, 3).toUpperCase()} ${y}`;
}

/** `1 January`. */
export function dayAndMonth(key: DayKey): string {
  const [, m, d] = parts(key);
  return `${d} ${MONTHS[m]}`;
}

/**
 * The stretch of days from `first` to `last`, as short as it can be said:
 * `3 – 9 Mar 2027`, `28 Feb – 4 Mar 2027`, `29 Dec 2026 – 2 Jan 2027`, or one day.
 */
export function daySpan(first: DayKey, last: DayKey): string {
  const [y1, m1, d1] = parts(first);
  const [y2, m2, d2] = parts(last);
  const month = (m: number) => MONTHS[m].slice(0, 3);
  const end = `${d2} ${month(m2)} ${y2}`;
  if (first === last) return end;
  if (y1 !== y2) return `${d1} ${month(m1)} ${y1} – ${end}`;
  if (m1 !== m2) return `${d1} ${month(m1)} – ${end}`;
  return `${d1} – ${end}`;
}

export function weekdayName(key: DayKey): string {
  return WEEKDAYS[weekdayOf(key)];
}

/** `Today`, `Yesterday`, a weekday for the past week, otherwise the date. */
export function relativeDay(key: DayKey, today: DayKey): string {
  const ago = daysBetween(key, today);
  if (ago === 0) return 'Today';
  if (ago === 1) return 'Yesterday';
  if (ago > 1 && ago < 7) return weekdayName(key);
  const [y] = parts(key);
  const [thisYear] = parts(today);
  return y === thisYear ? dayAndMonth(key) : `${dayAndMonth(key)} ${y}`;
}

export interface MonthRef {
  year: number;
  /** 0 = January. */
  month: number;
}

export function monthOf(key: DayKey): MonthRef {
  const [year, month] = parts(key);
  return { year, month };
}

export function shiftMonth(ref: MonthRef, amount: number): MonthRef {
  const index = ref.year * 12 + ref.month + amount;
  return { year: Math.floor(index / 12), month: ((index % 12) + 12) % 12 };
}

export function monthTitle(ref: MonthRef): string {
  return `${MONTHS[ref.month]} ${ref.year}`;
}

/**
 * The days of a month laid out in weeks that start on Monday. Cells outside
 * the month are `null`, so every row has exactly seven entries.
 */
export function monthGrid(ref: MonthRef): (DayKey | null)[][] {
  const first = `${ref.year}-${pad(ref.month + 1)}-01`;
  const daysInMonth = new Date(Date.UTC(ref.year, ref.month + 1, 0)).getUTCDate();
  const lead = (weekdayOf(first) + 6) % 7; // Monday first
  const cells: (DayKey | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(`${ref.year}-${pad(ref.month + 1)}-${pad(d)}`);
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (DayKey | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}
