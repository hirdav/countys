import type { CoverKey, RibbonKey } from '@/domain/types';

/**
 * Flat print colours with a black key line, after a mid-century book
 * illustration: a green hardback on a wooden desk, bright ribbons and tabs.
 */
export const colors = {
  ink: '#1C1A17',
  inkSoft: '#5A5247',
  inkFaint: '#8F8573',

  paper: '#F6EFDD',
  paperDeep: '#ECE1C6',
  paperLine: '#D6C8A4',
  /** Pages that have already been thumbed through. */
  paperRead: '#E3D2A6',

  wood: '#9A4A28',
  woodDark: '#7C3A1E',

  green: '#1F7A4F',
  greenDark: '#155C3A',
  yellow: '#F5CB3C',
  blue: '#2E5BD4',
  red: '#E8472C',
  lilac: '#AE90E8',
  pink: '#F5B9D2',
  orange: '#F08B2D',

  /** Ink-pad red for date stamps. */
  stamp: '#C2341F',
} as const;

export interface CoverStyle {
  label: string;
  base: string;
  /** The darker cloth of the spine. */
  spine: string;
  /** Text printed on the cover. */
  text: string;
  /** Whether the status bar icons above this cover should be light. */
  lightStatusBar: boolean;
}

export const covers: Record<CoverKey, CoverStyle> = {
  green: { label: 'Green', base: colors.green, spine: colors.greenDark, text: colors.paper, lightStatusBar: true },
  blue: { label: 'Blue', base: colors.blue, spine: '#2145A8', text: colors.paper, lightStatusBar: true },
  red: { label: 'Red', base: colors.red, spine: '#BC3520', text: colors.ink, lightStatusBar: false },
  yellow: { label: 'Yellow', base: colors.yellow, spine: '#D9A91F', text: colors.ink, lightStatusBar: false },
  lilac: { label: 'Lilac', base: colors.lilac, spine: '#8C6CD2', text: colors.ink, lightStatusBar: false },
  pink: { label: 'Pink', base: colors.pink, spine: '#E291B5', text: colors.ink, lightStatusBar: false },
  orange: { label: 'Orange', base: colors.orange, spine: '#CC6E18', text: colors.ink, lightStatusBar: false },
  ink: { label: 'Black', base: '#2B2722', spine: '#121110', text: colors.paper, lightStatusBar: true },
};

export const coverKeys = Object.keys(covers) as CoverKey[];

export const ribbons: Record<RibbonKey, { label: string; base: string }> = {
  red: { label: 'Red', base: colors.red },
  yellow: { label: 'Yellow', base: colors.yellow },
  blue: { label: 'Blue', base: colors.blue },
  pink: { label: 'Pink', base: colors.pink },
  green: { label: 'Green', base: colors.green },
  orange: { label: 'Orange', base: colors.orange },
};

export const ribbonKeys = Object.keys(ribbons) as RibbonKey[];

/** A ribbon that will stand out against each cover, used as the default pairing. */
export const ribbonFor: Record<CoverKey, RibbonKey> = {
  green: 'red',
  blue: 'yellow',
  red: 'blue',
  yellow: 'red',
  lilac: 'yellow',
  pink: 'blue',
  orange: 'green',
  ink: 'yellow',
};
