import {
  addReading,
  createReading,
  emptyLibrary,
  logSession,
  removeReading,
  removeSession,
  setFinished,
  updateReading,
} from '../library';
import type { LibraryState, NewReadingInput } from '../types';

const at = (iso: string) => new Date(iso);

const book = (over: Partial<NewReadingInput> = {}): NewReadingInput => ({
  title: '  The Overstory ',
  author: ' Richard Powers',
  kind: 'book',
  totalPages: 500,
  cover: 'green',
  ribbon: 'red',
  ...over,
});

function shelfWith(input: NewReadingInput = book()): LibraryState {
  return addReading(emptyLibrary, createReading(input, at('2027-01-01T08:00:00'), 'r1'));
}

describe('adding a reading', () => {
  it('tidies the text and starts the bookmark at the chosen page', () => {
    const r = createReading(book({ startPage: 40 }), at('2027-01-01T08:00:00'), 'r1');
    expect(r.title).toBe('The Overstory');
    expect(r.author).toBe('Richard Powers');
    expect(r.currentPage).toBe(40);
    expect(r.startPage).toBe(40);
    expect(r.finishedAt).toBeNull();
  });

  it('treats a missing or zero length as unknown', () => {
    expect(createReading(book({ totalPages: 0 }), at('2027-01-01T08:00:00'), 'r1').totalPages).toBeNull();
    expect(createReading(book({ totalPages: null }), at('2027-01-01T08:00:00'), 'r1').totalPages).toBeNull();
  });

  it('cannot start beyond the last page', () => {
    const r = createReading(book({ totalPages: 100, startPage: 250 }), at('2027-01-01T08:00:00'), 'r1');
    expect(r.currentPage).toBe(100);
    expect(r.finishedAt).not.toBeNull();
  });
});

describe('logging a session', () => {
  it('writes an entry and moves the bookmark', () => {
    const next = logSession(shelfWith(), { readingId: 'r1', toPage: 24, note: ' trees talk ' }, at('2027-01-02T21:00:00'), 's1');
    expect(next.readings[0].currentPage).toBe(24);
    expect(next.sessions).toEqual([
      expect.objectContaining({ id: 's1', fromPage: 0, toPage: 24, note: 'trees talk', day: '2027-01-02' }),
    ]);
  });

  it('chains each entry from where the last one stopped', () => {
    let s = logSession(shelfWith(), { readingId: 'r1', toPage: 24 }, at('2027-01-02T21:00:00'), 's1');
    s = logSession(s, { readingId: 'r1', toPage: 60 }, at('2027-01-03T21:00:00'), 's2');
    expect(s.sessions[0]).toEqual(expect.objectContaining({ id: 's2', fromPage: 24, toPage: 60 }));
  });

  it('records nothing when the page did not move and no note was written', () => {
    const before = shelfWith();
    expect(logSession(before, { readingId: 'r1', toPage: 0, note: '   ' }, at('2027-01-02T21:00:00'), 's1')).toBe(before);
  });

  it('keeps a note even when no pages were read', () => {
    const next = logSession(shelfWith(), { readingId: 'r1', toPage: 0, note: 'still thinking about it' }, at('2027-01-02T21:00:00'), 's1');
    expect(next.sessions).toHaveLength(1);
  });

  it('stops at the last page and marks the reading finished', () => {
    const next = logSession(shelfWith(), { readingId: 'r1', toPage: 900 }, at('2027-01-09T21:00:00'), 's1');
    expect(next.readings[0].currentPage).toBe(500);
    expect(next.sessions[0].toPage).toBe(500);
    expect(next.readings[0].finishedAt).toBe(at('2027-01-09T21:00:00').toISOString());
  });

  it('un-finishes when the bookmark is moved back', () => {
    let s = logSession(shelfWith(), { readingId: 'r1', toPage: 500 }, at('2027-01-09T21:00:00'), 's1');
    s = logSession(s, { readingId: 'r1', toPage: 480 }, at('2027-01-10T21:00:00'), 's2');
    expect(s.readings[0].finishedAt).toBeNull();
  });

  it('ignores an unknown reading', () => {
    const before = shelfWith();
    expect(logSession(before, { readingId: 'nope', toPage: 5 }, at('2027-01-02T21:00:00'), 's1')).toBe(before);
  });
});

describe('removing entries', () => {
  const two = () => {
    let s = logSession(shelfWith(), { readingId: 'r1', toPage: 24 }, at('2027-01-02T21:00:00'), 's1');
    return logSession(s, { readingId: 'r1', toPage: 60 }, at('2027-01-03T21:00:00'), 's2');
  };

  it('puts the bookmark back when the latest entry is removed', () => {
    const next = removeSession(two(), 's2', at('2027-01-04T09:00:00'));
    expect(next.sessions.map((s) => s.id)).toEqual(['s1']);
    expect(next.readings[0].currentPage).toBe(24);
  });

  it('leaves the bookmark alone when an older entry is removed', () => {
    const next = removeSession(two(), 's1', at('2027-01-04T09:00:00'));
    expect(next.sessions.map((s) => s.id)).toEqual(['s2']);
    expect(next.readings[0].currentPage).toBe(60);
  });

  it('removes a reading together with its entries', () => {
    expect(removeReading(two(), 'r1')).toEqual({ readings: [], sessions: [] });
  });
});

describe('editing a reading', () => {
  it('pulls the bookmark in when the book turns out to be shorter', () => {
    let s = logSession(shelfWith(), { readingId: 'r1', toPage: 300 }, at('2027-01-02T21:00:00'), 's1');
    s = updateReading(s, 'r1', { totalPages: 280 }, at('2027-01-03T09:00:00'));
    expect(s.readings[0].currentPage).toBe(280);
    expect(s.readings[0].finishedAt).not.toBeNull();
  });

  it('lets the reader declare an unpaged reading finished, and pick it back up', () => {
    let s = shelfWith(book({ kind: 'article', totalPages: null }));
    s = setFinished(s, 'r1', true, at('2027-01-03T09:00:00'));
    expect(s.readings[0].finishedAt).toBe(at('2027-01-03T09:00:00').toISOString());
    s = setFinished(s, 'r1', false, at('2027-01-04T09:00:00'));
    expect(s.readings[0].finishedAt).toBeNull();
  });
});
