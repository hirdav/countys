import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';

import { clampPage } from '@/domain/paging';

export interface PagerState {
  /** The page that is open, counted from 1. Always a page that exists. */
  page: number;
  pages: number;
  go: (page: number) => void;
}

/**
 * Which page of a list is open.
 *
 * The page number lives in the screen's address (`/diary?page=3`), not in
 * memory: it survives a reload, it can be bookmarked or sent to someone, and it
 * is still there on the way back from a reading. Page 1 is the plain address.
 *
 * `count` is how many items the whole list holds. When it grows, the newest
 * item has just been added at the front, so the list turns back to page 1 to
 * show it.
 */
export function usePager(pages: number, count: number, param = 'page'): PagerState {
  const params = useLocalSearchParams();
  // this screen's own navigation, so the page can be set even while another screen is on top
  const navigation = useNavigation();
  const page = clampPage(params[param], pages);

  const go = useCallback(
    (to: number) => {
      const next = clampPage(to, pages);
      // the router's types only know the params a route is declared with; a page number is an extra one
      const setParams = navigation.setParams as unknown as (params: Record<string, string | undefined>) => void;
      setParams({ [param]: next === 1 ? undefined : String(next) });
    },
    [navigation, pages, param]
  );

  const known = useRef(count);
  useEffect(() => {
    if (count > known.current && page !== 1) go(1);
    known.current = count;
  }, [count, page, go]);

  return { page, pages, go };
}
