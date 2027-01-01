/**
 * Long lists are shown a page at a time. These are the rules for cutting a list
 * into pages; they know nothing about the screen, so a list fetched from a
 * server a page at a time can follow the same ones.
 */

/** Entries on one page of a single reading's history. */
export const ENTRIES_PER_PAGE = 10;
/** Roughly how many entries one page of the diary holds. Days are never split, so a page can hold fewer. */
export const DIARY_PAGE_BUDGET = 12;
/** Readings on one page of a shelf. Even, so a two-column shelf ends on a full row. */
export const READINGS_PER_PAGE = 6;

/** How many pages `count` items fill. A list with nothing in it is still one (blank) page. */
export function pageCount(count: number, perPage: number): number {
  return Math.max(1, Math.ceil(count / perPage));
}

/**
 * The page to show when `wanted` is asked for. Anything that is not a page of
 * the list (a stale link, a number typed into the address bar, the last page
 * after its only entry was removed) lands on the nearest page that exists.
 */
export function clampPage(wanted: unknown, pages: number): number {
  const asked = typeof wanted === 'number' ? wanted : typeof wanted === 'string' ? Number(wanted) : NaN;
  if (!Number.isFinite(asked)) return 1;
  return Math.min(Math.max(1, Math.trunc(asked)), Math.max(1, pages));
}

/** The items on page `page` (counted from 1). */
export function pageOf<T>(items: T[], page: number, perPage: number): T[] {
  const start = (clampPage(page, pageCount(items.length, perPage)) - 1) * perPage;
  return items.slice(start, start + perPage);
}

/**
 * Cuts a list of groups into pages of about `budget` items without splitting a
 * group: a day in the diary stays whole, with its heading and its total. A
 * group bigger than the budget gets a page to itself.
 */
export function pagesOfGroups<T>(groups: T[], sizeOf: (group: T) => number, budget: number): T[][] {
  const pages: T[][] = [];
  let page: T[] = [];
  let used = 0;
  for (const group of groups) {
    const size = sizeOf(group);
    if (page.length > 0 && used + size > budget) {
      pages.push(page);
      page = [];
      used = 0;
    }
    page.push(group);
    used += size;
  }
  if (page.length > 0) pages.push(page);
  return pages;
}

/**
 * Which page numbers to offer when there is room for `slots` of them: always
 * the first and the last, the pages around the current one, and `null` where
 * numbers were left out. With 7 slots, page 5 of 12 gives 1 … 4 5 6 … 12.
 */
export function pageWindow(page: number, pages: number, slots = 7): (number | null)[] {
  const run = (from: number, length: number) => Array.from({ length }, (_, i) => from + i);
  if (pages <= slots) return run(1, pages);

  // the first and last page always show, so this many numbers are left for the middle
  const inner = slots - 2;
  if (page < inner) return [...run(1, inner), null, pages];
  if (page > pages - inner + 1) return [1, null, ...run(pages - inner + 1, inner)];

  const around = slots - 4;
  return [1, null, ...run(page - Math.floor(around / 2), around), null, pages];
}
