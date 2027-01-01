import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { newId } from '@/domain/ids';
import * as lib from '@/domain/library';
import type {
  LibraryState,
  LogSessionInput,
  NewReadingInput,
  Reading,
  Session,
} from '@/domain/types';

/**
 * The whole diary lives on the device. Every change goes through the pure
 * functions in `domain/library`, so the rules are tested without a store and
 * the storage behind this (AsyncStorage today) can be swapped for SQLite or a
 * sync backend later without touching a screen.
 */
interface LibraryStore extends LibraryState {
  /** False until the saved diary has been read back from disk. */
  hydrated: boolean;
  addReading: (input: NewReadingInput) => Reading;
  updateReading: (id: string, patch: lib.ReadingPatch) => void;
  removeReading: (id: string) => void;
  setFinished: (id: string, finished: boolean) => void;
  /** Returns the new entry, or `null` when there was nothing to record. */
  logSession: (input: LogSessionInput) => Session | null;
  updateSessionNote: (sessionId: string, note: string) => void;
  removeSession: (sessionId: string) => void;
}

const SCHEMA_VERSION = 1;

export const useLibrary = create<LibraryStore>()(
  persist(
    (set, get) => ({
      ...lib.emptyLibrary,
      hydrated: false,

      addReading: (input) => {
        const reading = lib.createReading(input, new Date(), newId());
        set((state) => lib.addReading(state, reading));
        return reading;
      },

      updateReading: (id, patch) => set((state) => lib.updateReading(state, id, patch, new Date())),

      removeReading: (id) => set((state) => lib.removeReading(state, id)),

      setFinished: (id, finished) =>
        set((state) => lib.setFinished(state, id, finished, new Date())),

      logSession: (input) => {
        const id = newId();
        set((state) => lib.logSession(state, input, new Date(), id));
        return get().sessions.find((s) => s.id === id) ?? null;
      },

      updateSessionNote: (sessionId, note) =>
        set((state) => lib.updateSessionNote(state, sessionId, note)),

      removeSession: (sessionId) =>
        set((state) => lib.removeSession(state, sessionId, new Date())),
    }),
    {
      name: 'countys.library',
      version: SCHEMA_VERSION,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ readings, sessions }) => ({ readings, sessions }),
      // Runs whether or not reading the file worked: a corrupt file must not
      // leave the app stuck on the splash screen.
      onRehydrateStorage: () => () => {
        useLibrary.setState({ hydrated: true });
      },
    }
  )
);

export const useReading = (id: string | undefined) =>
  useLibrary((state) => state.readings.find((r) => r.id === id));
