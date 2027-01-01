import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { dayKey } from '@/domain/dates';
import type { DayKey } from '@/domain/types';

/**
 * Today's date as the diary sees it. Re-checks when the app comes back to the
 * foreground and at midnight, so a diary left open overnight turns the page.
 */
export function useToday(): DayKey {
  const [today, setToday] = useState(() => dayKey(new Date()));

  useEffect(() => {
    const refresh = () => setToday(dayKey(new Date()));

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });

    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
    const timer = setTimeout(refresh, midnight.getTime() - now.getTime());

    return () => {
      subscription.remove();
      clearTimeout(timer);
    };
  }, [today]);

  return today;
}
