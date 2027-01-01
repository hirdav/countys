import type { CoverKey, RibbonKey } from '@/domain/types';

/**
 * Three colours do the work: a black wash for the night-time page, one safety
 * orange that glows against it, and white. Greys only step between them.
 */
export const colors = {
  bg: '#0C0C0C',
  surface: '#191919',
  surfaceHigh: '#242424',
  /** Card edges and dividers. */
  hairline: 'rgba(255,255,255,0.10)',
  /** Outlined controls: inputs, ghost buttons. */
  outline: 'rgba(255,255,255,0.26)',

  text: '#FFFFFF',
  textDim: '#A8A8A8',
  textFaint: '#727272',

  orange: '#F4601C',
  orangeLight: '#FF8A3D',
  orangeDeep: '#E2300A',

  white: '#FFFFFF',
  /** Text on a white card. */
  onWhite: '#0C0C0C',
  onWhiteDim: '#5E5E5E',

  danger: '#FF6B5E',
} as const;

/** Top-to-bottom fills. The orange runs from a lit edge down into red, like an ember. */
export const gradients = {
  orange: ['#FF7E33', '#F4601C', '#E2300A'],
  fadeToBg: ['rgba(12,12,12,0)', '#0C0C0C'],
} as const;

export interface CoverStyle {
  label: string;
  base: string;
  /** The darker cloth of the spine. */
  spine: string;
}

/** Book covers are the only other colours in the app, so each reading stays recognisable. */
export const covers: Record<CoverKey, CoverStyle> = {
  orange: { label: 'Orange', base: '#F4601C', spine: '#C2410C' },
  yellow: { label: 'Yellow', base: '#FFC53D', spine: '#D99A0B' },
  green: { label: 'Green', base: '#34C77B', spine: '#1F9457' },
  blue: { label: 'Blue', base: '#4C82FF', spine: '#2F5FD6' },
  lilac: { label: 'Lilac', base: '#B59BFF', spine: '#8B6CE6' },
  pink: { label: 'Pink', base: '#FF8FBF', spine: '#DB6196' },
  red: { label: 'Red', base: '#FF5A4F', spine: '#D13A30' },
  ink: { label: 'White', base: '#F2F2F2', spine: '#BDBDBD' },
};

export const coverKeys = Object.keys(covers) as CoverKey[];

export const ribbons: Record<RibbonKey, { label: string; base: string }> = {
  orange: { label: 'Orange', base: '#F4601C' },
  yellow: { label: 'Yellow', base: '#FFC53D' },
  red: { label: 'Red', base: '#FF5A4F' },
  pink: { label: 'Pink', base: '#FF8FBF' },
  blue: { label: 'Blue', base: '#4C82FF' },
  green: { label: 'Green', base: '#34C77B' },
};

export const ribbonKeys = Object.keys(ribbons) as RibbonKey[];

/** A ribbon that will stand out against each cover, used as the default pairing. */
export const ribbonFor: Record<CoverKey, RibbonKey> = {
  green: 'yellow',
  blue: 'yellow',
  red: 'blue',
  yellow: 'red',
  lilac: 'yellow',
  pink: 'blue',
  orange: 'yellow',
  ink: 'orange',
};
