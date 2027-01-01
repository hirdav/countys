import {
  currentStreak,
  groupByDay,
  lastDays,
  longestStreak,
  nextMilestone,
  paceFor,
  pagesIn,
  progressOf,
  summarise,
  totalPagesRead,
} from '../stats';
import type { Reading, Session } from '../types';

let n = 0;
const entry = (day: string, fromPage: number, toPage: number, over: Partial<Session> = {}): Session => ({
  id: `s${++n}`,
  readingId: 'r1',
  at: `${day}T20:00:00.000Z`,
  day,
  fromPage,
  toPage,
  note: '',
  ...over,
});

const reading = (over: Partial<Reading> = {}): Reading => ({
  id: 'r1',
  title: 'Book',
  author: '',
  kind: 'book',
  totalPages: 200,
  startPage: 0,
  currentPage: 0,
  cover: 'green',
  ribbon: 'red',
  createdAt: '2027-01-01T00:00:00.000Z',
  finishedAt: null,
  ...over,
});

describe('pages', () => {
  it('never counts a backwards correction as negative reading', () => {
    expect(pagesIn(entry('2027-01-01', 50, 40))).toBe(0);
    expect(totalPagesRead([entry('2027-01-01', 0, 30), entry('2027-01-02', 30, 20), entry('2027-01-03', 20, 45)])).toBe(55);
  });
});

describe('progress', () => {
  it('is unknown without a page total', () => {
    expect(progressOf({ currentPage: 12, totalPages: null })).toEqual({ fraction: null, percent: null, pagesLeft: null });
  });

  it('only says 100% on the last page', () => {
    expect(progressOf({ currentPage: 199, totalPages: 200 }).percent).toBe(99);
    expect(progressOf({ currentPage: 200, totalPages: 200 })).toEqual({ fraction: 1, percent: 100, pagesLeft: 0 });
  });
});

describe('streaks', () => {
  const run = [entry('2027-01-05', 0, 10), entry('2027-01-06', 10, 20), entry('2027-01-07', 20, 30)];

  it('counts consecutive days ending today', () => {
    expect(currentStreak(run, '2027-01-07')).toBe(3);
  });

  it('is still alive the morning after', () => {
    expect(currentStreak(run, '2027-01-08')).toBe(3);
  });

  it('is broken after a full day off', () => {
    expect(currentStreak(run, '2027-01-09')).toBe(0);
  });

  it('counts a day with only a note, but not a bare correction', () => {
    const withNote = [...run, entry('2027-01-08', 30, 30, { note: 'reread the ending' })];
    expect(currentStreak(withNote, '2027-01-08')).toBe(4);
    const withCorrection = [...run, entry('2027-01-08', 30, 28)];
    expect(currentStreak(withCorrection, '2027-01-09')).toBe(0);
  });

  it('finds the longest run in the whole diary', () => {
    const diary = [...run, entry('2027-02-01', 30, 40), entry('2027-02-02', 40, 50)];
    expect(longestStreak(diary)).toBe(3);
    expect(longestStreak([])).toBe(0);
  });
});

describe('history', () => {
  it('fills a week with zeroes for days off, oldest first', () => {
    const week = lastDays([entry('2027-01-05', 0, 10), entry('2027-01-07', 10, 35)], '2027-01-07', 7);
    expect(week.map((d) => d.pages)).toEqual([0, 0, 0, 0, 10, 0, 25]);
    expect(week[0].day).toBe('2027-01-01');
  });

  it('groups the diary by day, newest first', () => {
    const groups = groupByDay([
      entry('2027-01-05', 0, 10),
      entry('2027-01-07', 10, 20, { at: '2027-01-07T08:00:00.000Z' }),
      entry('2027-01-07', 20, 35, { at: '2027-01-07T22:00:00.000Z' }),
    ]);
    expect(groups.map((g) => [g.day, g.pages])).toEqual([['2027-01-07', 25], ['2027-01-05', 10]]);
    expect(groups[0].sessions.map((s) => s.toPage)).toEqual([35, 20]);
  });
});

describe('pace', () => {
  it('estimates the sittings left from this reading\'s own history', () => {
    const sessions = [entry('2027-01-05', 0, 20), entry('2027-01-06', 20, 60)];
    expect(paceFor(reading({ currentPage: 60 }), sessions)).toEqual({ pagesPerSitting: 30, sittingsLeft: 5 });
  });

  it('has no estimate before anything was read', () => {
    expect(paceFor(reading(), [])).toBeNull();
  });
});

describe('summary', () => {
  it('adds the diary up', () => {
    const sessions = [entry('2027-01-06', 0, 20), entry('2027-01-07', 20, 60)];
    const s = summarise([reading({ currentPage: 60 }), reading({ id: 'r2', finishedAt: '2027-01-02T00:00:00.000Z' })], sessions, '2027-01-07');
    expect(s).toEqual(
      expect.objectContaining({ totalPages: 60, pagesToday: 40, pagesThisWeek: 60, streak: 2, finished: 1, inProgress: 1, readingDays: 2 })
    );
  });
});

describe('nextMilestone', () => {
  it('starts at the first milestone with nothing read', () => {
    expect(nextMilestone(0)).toEqual({ target: 50, from: 0, pagesLeft: 50, fraction: 0 });
  });

  it('measures progress from the milestone just passed', () => {
    expect(nextMilestone(175)).toEqual({ target: 250, from: 100, pagesLeft: 75, fraction: 0.5 });
  });

  it('moves on as soon as a milestone is reached', () => {
    expect(nextMilestone(500)).toMatchObject({ target: 1000, from: 500, pagesLeft: 500, fraction: 0 });
  });

  it('keeps going past the end of the list', () => {
    expect(nextMilestone(100000)).toMatchObject({ target: 200000, from: 100000, fraction: 0 });
    expect(nextMilestone(250000)).toMatchObject({ target: 300000, from: 200000, fraction: 0.5 });
  });

  it('treats a negative total as nothing read', () => {
    expect(nextMilestone(-5).fraction).toBe(0);
  });
});
