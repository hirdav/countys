export * from './colors';
export * from './type';

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

/** Everything is soft: cards are generously rounded and controls are full pills. */
export const radius = { sm: 12, md: 18, lg: 26, pill: 999 } as const;

/** Content never stretches wider than this, so tablets keep a phone-like measure. */
export const MAX_PAGE_WIDTH = 560;

/** Pin a view to all four edges of its parent. */
export const fill = { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 } as const;
