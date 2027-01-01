export * from './colors';
export * from './type';

/** Weight of the black key line around every drawn object. */
export const LINE = 2;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 4, md: 8, lg: 14 } as const;

/** Content never stretches wider than this, so tablets keep a page-like measure. */
export const MAX_PAGE_WIDTH = 560;

/** Pin a view to all four edges of its parent. */
export const fill = { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 } as const;
