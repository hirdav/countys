import { clampPage, pageCount, pageOf, pagesOfGroups, pageWindow } from '../paging';

describe('paging', () => {
  it('counts the pages a list fills, and calls an empty list one page', () => {
    expect(pageCount(0, 10)).toBe(1);
    expect(pageCount(1, 10)).toBe(1);
    expect(pageCount(10, 10)).toBe(1);
    expect(pageCount(11, 10)).toBe(2);
    expect(pageCount(169, 10)).toBe(17);
  });

  it('lands on a page that exists, whatever was asked for', () => {
    expect(clampPage(3, 5)).toBe(3);
    expect(clampPage('3', 5)).toBe(3);
    // a link to a page that is no longer there, or never was
    expect(clampPage(9, 5)).toBe(5);
    expect(clampPage(0, 5)).toBe(1);
    expect(clampPage(-2, 5)).toBe(1);
    expect(clampPage('2.9', 5)).toBe(2);
    // nothing asked for, or nonsense in the address bar
    expect(clampPage(undefined, 5)).toBe(1);
    expect(clampPage('abc', 5)).toBe(1);
    expect(clampPage(['2', '3'], 5)).toBe(1);
    expect(clampPage(Infinity, 5)).toBe(1);
  });

  it('hands out the items of one page', () => {
    const items = Array.from({ length: 23 }, (_, i) => i + 1);
    expect(pageOf(items, 1, 10)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(pageOf(items, 3, 10)).toEqual([21, 22, 23]);
    // past the end is the last page, not a blank one
    expect(pageOf(items, 7, 10)).toEqual([21, 22, 23]);
    expect(pageOf([], 1, 10)).toEqual([]);
  });

  it('shows every item exactly once across the pages', () => {
    const items = Array.from({ length: 47 }, (_, i) => i);
    const seen = Array.from({ length: pageCount(items.length, 6) }, (_, p) => pageOf(items, p + 1, 6)).flat();
    expect(seen).toEqual(items);
  });

  describe('pages of whole groups', () => {
    const size = (group: number[]) => group.length;
    const day = (entries: number) => Array.from({ length: entries }, (_, i) => i);

    it('fills each page up to the budget without splitting a group', () => {
      const days = [day(2), day(1), day(3), day(2), day(1), day(4)];
      const pages = pagesOfGroups(days, size, 6);
      expect(pages.map((page) => page.map(size))).toEqual([
        [2, 1, 3],
        [2, 1],
        [4],
      ]);
    });

    it('gives a group bigger than the budget a page to itself', () => {
      const pages = pagesOfGroups([day(1), day(9), day(1), day(1)], size, 4);
      expect(pages.map((page) => page.map(size))).toEqual([[1], [9], [1, 1]]);
    });

    it('keeps every group, in order', () => {
      const days = [day(3), day(5), day(1), day(1), day(7), day(2), day(2)];
      expect(pagesOfGroups(days, size, 5).flat()).toEqual(days);
    });

    it('makes no pages out of nothing', () => {
      expect(pagesOfGroups([], size, 5)).toEqual([]);
    });
  });

  describe('the page numbers on offer', () => {
    it('offers them all when they fit', () => {
      expect(pageWindow(1, 1)).toEqual([1]);
      expect(pageWindow(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });

    it('keeps the first, the last and the neighbours of the current page', () => {
      expect(pageWindow(5, 12)).toEqual([1, null, 4, 5, 6, null, 12]);
      expect(pageWindow(1, 12)).toEqual([1, 2, 3, 4, 5, null, 12]);
      expect(pageWindow(4, 12)).toEqual([1, 2, 3, 4, 5, null, 12]);
      expect(pageWindow(9, 12)).toEqual([1, null, 8, 9, 10, 11, 12]);
      expect(pageWindow(12, 12)).toEqual([1, null, 8, 9, 10, 11, 12]);
    });

    it('makes do with five slots on a narrow screen', () => {
      expect(pageWindow(1, 12, 5)).toEqual([1, 2, 3, null, 12]);
      expect(pageWindow(3, 12, 5)).toEqual([1, null, 3, null, 12]);
      expect(pageWindow(7, 12, 5)).toEqual([1, null, 7, null, 12]);
      expect(pageWindow(11, 12, 5)).toEqual([1, null, 10, 11, 12]);
    });

    it('always fills its slots and always includes the current page', () => {
      for (const slots of [5, 7, 9]) {
        for (let pages = 1; pages <= 40; pages++) {
          for (let page = 1; page <= pages; page++) {
            const offered = pageWindow(page, pages, slots);
            expect(offered).toHaveLength(Math.min(pages, slots));
            expect(offered).toContain(page);
            expect(offered[0]).toBe(1);
            expect(offered[offered.length - 1]).toBe(pages);
            // numbers only ever go up, and a gap really does skip something
            const numbers = offered.filter((n): n is number => n != null);
            expect([...numbers].sort((a, b) => a - b)).toEqual(numbers);
            offered.forEach((slot, i) => {
              if (slot == null) expect((offered[i + 1] as number) - (offered[i - 1] as number)).toBeGreaterThan(1);
            });
          }
        }
      }
    });
  });
});
