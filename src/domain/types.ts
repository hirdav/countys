/** What is being read. Articles and "other" usually have no page total. */
export type ReadingKind = 'book' | 'article' | 'other';

export type CoverKey = 'green' | 'blue' | 'red' | 'yellow' | 'lilac' | 'pink' | 'orange' | 'ink';
export type RibbonKey = 'red' | 'yellow' | 'blue' | 'pink' | 'green' | 'orange';

/** A local calendar day, `YYYY-MM-DD`, in the reader's own time zone. */
export type DayKey = string;

export interface Reading {
  id: string;
  title: string;
  author: string;
  kind: ReadingKind;
  /** `null` when the length is unknown or does not apply. */
  totalPages: number | null;
  /** Where the bookmark was when this was added to the diary. */
  startPage: number;
  /** Where the bookmark is now. */
  currentPage: number;
  cover: CoverKey;
  ribbon: RibbonKey;
  /** ISO timestamp. */
  createdAt: string;
  /** ISO timestamp, or `null` while still being read. */
  finishedAt: string | null;
}

/** One diary entry: the bookmark moved, and / or something was written down. */
export interface Session {
  id: string;
  readingId: string;
  /** ISO timestamp of when it was written. */
  at: string;
  /** The local day it belongs to. Stored so a later change of time zone cannot reshuffle the diary. */
  day: DayKey;
  fromPage: number;
  toPage: number;
  note: string;
}

export interface LibraryState {
  readings: Reading[];
  sessions: Session[];
}

export interface NewReadingInput {
  title: string;
  author?: string;
  kind: ReadingKind;
  totalPages: number | null;
  startPage?: number;
  cover: CoverKey;
  ribbon: RibbonKey;
}

export interface LogSessionInput {
  readingId: string;
  toPage: number;
  note?: string;
}
