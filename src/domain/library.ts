import { dayKey } from './dates';
import type {
  LibraryState,
  LogSessionInput,
  NewReadingInput,
  Reading,
  Session,
} from './types';

/** Nothing printed is longer than this; it only stops a slipped finger from logging a million pages. */
export const MAX_PAGE = 99_999;

export const emptyLibrary: LibraryState = { readings: [], sessions: [] };

const clampPage = (page: number, total: number | null) => {
  const whole = Number.isFinite(page) ? Math.round(page) : 0;
  return Math.min(Math.max(whole, 0), total ?? MAX_PAGE);
};

const cleanTotal = (total: number | null | undefined) =>
  total != null && Number.isFinite(total) && total > 0 ? Math.min(Math.round(total), MAX_PAGE) : null;

/** A reading with a known length is finished exactly when the bookmark reaches the last page. */
function withFinishState(reading: Reading, now: Date): Reading {
  if (reading.totalPages == null) return reading;
  const done = reading.currentPage >= reading.totalPages;
  if (done === (reading.finishedAt != null)) return reading;
  return { ...reading, finishedAt: done ? now.toISOString() : null };
}

export function createReading(input: NewReadingInput, now: Date, id: string): Reading {
  const totalPages = cleanTotal(input.totalPages);
  const startPage = clampPage(input.startPage ?? 0, totalPages);
  return withFinishState(
    {
      id,
      title: input.title.trim(),
      author: (input.author ?? '').trim(),
      kind: input.kind,
      totalPages,
      startPage,
      currentPage: startPage,
      cover: input.cover,
      ribbon: input.ribbon,
      createdAt: now.toISOString(),
      finishedAt: null,
    },
    now
  );
}

export function addReading(state: LibraryState, reading: Reading): LibraryState {
  return { ...state, readings: [reading, ...state.readings] };
}

export type ReadingPatch = Partial<
  Pick<Reading, 'title' | 'author' | 'kind' | 'totalPages' | 'cover' | 'ribbon'>
>;

export function updateReading(
  state: LibraryState,
  id: string,
  patch: ReadingPatch,
  now: Date
): LibraryState {
  return {
    ...state,
    readings: state.readings.map((r) => {
      if (r.id !== id) return r;
      const next: Reading = { ...r, ...patch };
      if (patch.title != null) next.title = patch.title.trim();
      if (patch.author != null) next.author = patch.author.trim();
      if ('totalPages' in patch) {
        next.totalPages = cleanTotal(patch.totalPages);
        next.currentPage = clampPage(next.currentPage, next.totalPages);
        next.startPage = Math.min(next.startPage, next.currentPage);
      }
      return withFinishState(next, now);
    }),
  };
}

export function removeReading(state: LibraryState, id: string): LibraryState {
  return {
    readings: state.readings.filter((r) => r.id !== id),
    sessions: state.sessions.filter((s) => s.readingId !== id),
  };
}

/** For readings without a page total, finishing is something the reader declares. */
export function setFinished(
  state: LibraryState,
  id: string,
  finished: boolean,
  now: Date
): LibraryState {
  return {
    ...state,
    readings: state.readings.map((r) => {
      if (r.id !== id) return r;
      if (!finished) return { ...r, finishedAt: null };
      return r.finishedAt ? r : { ...r, finishedAt: now.toISOString() };
    }),
  };
}

/**
 * Writes a diary entry and moves the bookmark. Returns the same state object
 * when there is nothing to record (unknown reading, or no movement and no note).
 */
export function logSession(
  state: LibraryState,
  input: LogSessionInput,
  now: Date,
  id: string
): LibraryState {
  const reading = state.readings.find((r) => r.id === input.readingId);
  if (!reading) return state;

  const toPage = clampPage(input.toPage, reading.totalPages);
  const note = (input.note ?? '').trim();
  if (toPage === reading.currentPage && note === '') return state;

  const session: Session = {
    id,
    readingId: reading.id,
    at: now.toISOString(),
    day: dayKey(now),
    fromPage: reading.currentPage,
    toPage,
    note,
  };

  return {
    readings: state.readings.map((r) =>
      r.id === reading.id ? withFinishState({ ...r, currentPage: toPage }, now) : r
    ),
    sessions: [session, ...state.sessions],
  };
}

export function updateSessionNote(state: LibraryState, sessionId: string, note: string): LibraryState {
  return {
    ...state,
    sessions: state.sessions.map((s) => (s.id === sessionId ? { ...s, note: note.trim() } : s)),
  };
}

/**
 * Tears an entry out of the diary. If it was the latest entry for its reading
 * the bookmark goes back to where it was before; older entries are removed
 * without disturbing the bookmark.
 */
export function removeSession(state: LibraryState, sessionId: string, now: Date): LibraryState {
  const session = state.sessions.find((s) => s.id === sessionId);
  if (!session) return state;

  const sessions = state.sessions.filter((s) => s.id !== sessionId);
  const wasLatest = !sessions.some((s) => s.readingId === session.readingId && s.at > session.at);
  if (!wasLatest) return { ...state, sessions };

  return {
    sessions,
    readings: state.readings.map((r) =>
      r.id === session.readingId
        ? withFinishState({ ...r, currentPage: clampPage(session.fromPage, r.totalPages) }, now)
        : r
    ),
  };
}
