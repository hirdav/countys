import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Width of the side navigation when it shows labels, and when it is icons only. */
export const SIDEBAR_WIDTH = 264;
export const RAIL_WIDTH = 92;

/**
 * Widest a screen's content grows: `full` for screens that spread into columns,
 * `split` for a task with a side panel, `form` for a single column of fields.
 */
export const PAGE_MAX = { full: 1168, split: 1000, form: 560 } as const;
export type PageSize = keyof typeof PAGE_MAX;

/** Width of the second column on screens that have one, and the gap beside it. */
export const ASIDE_WIDTH = 360;
export const COLUMN_GAP = 28;

export interface Layout {
  /** Where the navigation lives: a bar along the bottom, an icon rail, or a full sidebar. */
  nav: 'bar' | 'rail' | 'sidebar';
  /** Padding at the left and right edges of a screen. */
  gutter: number;
  /** Room for more than a phone's single column: grids go two-up, headlines grow. */
  roomy: boolean;
  /** Room for a main column with an aside next to it. */
  wide: boolean;
  /**
   * Too little height to keep anything pinned: a phone on its side, a squashed
   * window. Headlines scroll away with the page and the navigation tightens up.
   */
  short: boolean;
  /** Width of a full-size page inside its gutters. */
  pageWidth: number;
  /** Width of the main column on a full-size page (the page, less the aside when there is one). */
  mainWidth: number;
}

/**
 * The one place that decides how a screen is arranged for the space it has.
 * Everything is measured from the part of the window that is safe to draw in
 * (clear of notches, rounded corners and system bars), so the same rules serve
 * a phone, a tablet and a browser window being dragged wider and narrower.
 */
export function useLayout(): Layout {
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const width = window.width - insets.left - insets.right;
  const height = window.height - insets.top - insets.bottom;

  const short = height < 500;
  // a bar along the bottom costs height, so a short window takes the rail as soon as it fits
  const nav = width >= 1180 ? 'sidebar' : width >= 760 || (short && width >= 560) ? 'rail' : 'bar';
  const content = width - (nav === 'sidebar' ? SIDEBAR_WIDTH : nav === 'rail' ? RAIL_WIDTH : 0);
  const roomy = content >= 640;
  const wide = content >= 900;
  const gutter = roomy ? 36 : 20;
  const pageWidth = Math.min(content - gutter * 2, PAGE_MAX.full);

  return {
    nav,
    gutter,
    roomy,
    wide,
    short,
    pageWidth,
    mainWidth: wide ? pageWidth - ASIDE_WIDTH - COLUMN_GAP : pageWidth,
  };
}
