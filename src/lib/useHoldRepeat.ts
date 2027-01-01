import { useCallback, useEffect, useRef } from 'react';

/**
 * Tap for one step; hold and it repeats, slowly at first and then faster,
 * like leafing through a book with your thumb.
 *
 * The single step hangs off `onPress` and the run off `onLongPress` because
 * those two are the only press events delivered the same way on Android, iOS
 * and the web. (`onPressIn` is skipped for a quick tap on the web.) A long
 * press suppresses `onPress`, so a hold never adds a stray extra step.
 */
export function useHoldRepeat(action: () => void) {
  const latest = useRef(action);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    latest.current = action;
  }, [action]);

  const stop = useCallback(() => {
    if (timer.current != null) clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const run = useCallback(() => {
    stop();
    let delay = 170;
    const again = () => {
      latest.current();
      delay = Math.max(40, delay * 0.86);
      timer.current = setTimeout(again, delay);
    };
    again();
  }, [stop]);

  const once = useCallback(() => latest.current(), []);

  useEffect(() => stop, [stop]);

  return { onPress: once, onLongPress: run, onPressOut: stop, delayLongPress: 280 };
}
