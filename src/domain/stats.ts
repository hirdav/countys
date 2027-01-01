import { addDays, daysBetween } from './dates';
import type { DayKey, Reading, Session } from './types';

/** Pages gained by an entry. Moving the bookmark backwards is a correction, not negative reading. */
export const pagesIn = (session: Session) => Math.max(0, session.toPage - session.fromPage);

/** An entry counts as "having read that day" if pages were turned or something was written. */
const isReadingEntry = (session: Session) => pagesIn(session) > 0 || session.note !== '';

export interface Progress {
  /** 0–1, or `null` when the length is unknown. */
  fraction: number | null;
  percent: number | null;
  pagesLeft: number | null;
}

export function progressOf(reading: Pick<Reading, 'currentPage' | 'totalPages'>): Progress {
  if (reading.totalPages == null || reading.totalPages <= 0) {
    return { fraction: null, percent: null, pagesLeft: null };
  }
  const fraction = Math.min(1, Math.max(0, reading.currentPage / reading.totalPages));
  return {
    fraction,
    // 99% until the last page is actually reached: "100%" should mean finished
    percent: fraction === 1 ? 100 : Math.min(99, Math.round(fraction * 100)),
    pagesLeft: Math.max(0, reading.totalPages - reading.currentPage),
  };
}

export function totalPagesRead(sessions: Session[]): number {
  return sessions.reduce((sum, s) => sum + pagesIn(s), 0);
}

export function pagesByDay(sessions: Session[]): Record<DayKey, number> {
  const days: Record<DayKey, number> = {};
  for (const s of sessions) days[s.day] = (days[s.day] ?? 0) + pagesIn(s);
  return days;
}

export function readingDays(sessions: Session[]): Set<DayKey> {
  const days = new Set<DayKey>();
  for (const s of sessions) if (isReadingEntry(s)) days.add(s.day);
  return days;
}

/**
 * Consecutive reading days up to today. A streak is still alive if today has
 * no entry yet but yesterday does: the day is not over.
 */
export function currentStreak(sessions: Session[], today: DayKey): number {
  const days = readingDays(sessions);
  let cursor = days.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (days.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function longestStreak(sessions: Session[]): number {
  const days = [...readingDays(sessions)].sort();
  let best = 0;
  let run = 0;
  let previous: DayKey | null = null;
  for (const day of days) {
    run = previous != null && daysBetween(previous, day) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  }
  return best;
}

export interface DayTotal {
  day: DayKey;
  pages: number;
}

/** The last `count` days ending today, oldest first, with zero-filled gaps. */
export function lastDays(sessions: Session[], today: DayKey, count: number): DayTotal[] {
  const byDay = pagesByDay(sessions);
  return Array.from({ length: count }, (_, i) => {
    const day = addDays(today, i - (count - 1));
    return { day, pages: byDay[day] ?? 0 };
  });
}

const newestFirst = (a: Session, b: Session) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0);

export function sessionsFor(sessions: Session[], readingId: string): Session[] {
  return sessions.filter((s) => s.readingId === readingId).sort(newestFirst);
}

export interface DayGroup {
  day: DayKey;
  sessions: Session[];
  pages: number;
}

/** The diary in reading order: newest day first, newest entry first within a day. */
export function groupByDay(sessions: Session[]): DayGroup[] {
  const groups = new Map<DayKey, Session[]>();
  for (const s of [...sessions].sort(newestFirst)) {
    const list = groups.get(s.day);
    if (list) list.push(s);
    else groups.set(s.day, [s]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([day, list]) => ({ day, sessions: list, pages: totalPagesRead(list) }));
}

export interface Pace {
  /** Average pages on a day this was read. */
  pagesPerSitting: number;
  /** Reading days left at that pace, or `null` when the length is unknown. */
  sittingsLeft: number | null;
}

/** How fast this particular reading has been going, from its own history. */
export function paceFor(reading: Reading, sessions: Session[]): Pace | null {
  const byDay = pagesByDay(sessions.filter((s) => s.readingId === reading.id));
  const active = Object.values(byDay).filter((pages) => pages > 0);
  if (active.length === 0) return null;
  const pagesPerSitting = active.reduce((a, b) => a + b, 0) / active.length;
  const { pagesLeft } = progressOf(reading);
  return {
    pagesPerSitting: Math.round(pagesPerSitting),
    sittingsLeft: pagesLeft == null || pagesLeft === 0 ? null : Math.ceil(pagesLeft / pagesPerSitting),
  };
}

export interface Summary {
  totalPages: number;
  pagesToday: number;
  pagesThisWeek: number;
  streak: number;
  longestStreak: number;
  readingDays: number;
  finished: number;
  inProgress: number;
}

export function summarise(readings: Reading[], sessions: Session[], today: DayKey): Summary {
  const week = lastDays(sessions, today, 7);
  return {
    totalPages: totalPagesRead(sessions),
    pagesToday: week[week.length - 1].pages,
    pagesThisWeek: week.reduce((sum, d) => sum + d.pages, 0),
    streak: currentStreak(sessions, today),
    longestStreak: longestStreak(sessions),
    readingDays: readingDays(sessions).size,
    finished: readings.filter((r) => r.finishedAt != null).length,
    inProgress: readings.filter((r) => r.finishedAt == null).length,
  };
}

/** Round numbers worth celebrating on the way up. */
const MILESTONES = [50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000];

export interface Milestone {
  /** The milestone being worked towards. */
  target: number;
  /** The one before it, where this stretch began. */
  from: number;
  pagesLeft: number;
  /** 0–1 of the way from `from` to `target`. */
  fraction: number;
}

/** The next round number of pages ahead of a reader, and how far along they are to it. */
export function nextMilestone(totalPages: number): Milestone {
  const total = Math.max(0, totalPages);
  const last = MILESTONES[MILESTONES.length - 1];
  let target = MILESTONES.find((m) => m > total);
  // beyond the list, keep going in steps of the largest one
  if (target == null) target = (Math.floor(total / last) + 1) * last;
  const index = MILESTONES.indexOf(target);
  const from = index > 0 ? MILESTONES[index - 1] : index === 0 ? 0 : target - last;
  return {
    target,
    from,
    pagesLeft: target - total,
    fraction: (total - from) / (target - from),
  };
}
