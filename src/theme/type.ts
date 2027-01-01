import { InterTight_400Regular_Italic } from '@expo-google-fonts/inter-tight/400Regular_Italic';
import { InterTight_500Medium } from '@expo-google-fonts/inter-tight/500Medium';
import { InterTight_600SemiBold } from '@expo-google-fonts/inter-tight/600SemiBold';
import { Outfit_400Regular } from '@expo-google-fonts/outfit/400Regular';
import { Outfit_500Medium } from '@expo-google-fonts/outfit/500Medium';
import { Outfit_600SemiBold } from '@expo-google-fonts/outfit/600SemiBold';
import type { TextStyle } from 'react-native';

/**
 * Two faces:
 *  - Inter Tight, a close-set grotesque, for headlines and figures;
 *  - Outfit, a round geometric sans, for everything you read at small sizes.
 * Notes the reader wrote are set in Inter Tight italic so they sound like a voice.
 */
export const fontAssets = {
  InterTight_500Medium,
  InterTight_600SemiBold,
  InterTight_400Regular_Italic,
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
};

export const fonts = {
  display: 'InterTight_500Medium',
  displayBold: 'InterTight_600SemiBold',
  italic: 'InterTight_400Regular_Italic',
  body: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  semibold: 'Outfit_600SemiBold',
} as const;

export const text = {
  /** Screen headlines, usually two-tone: a white line, then a grey one. */
  display: { fontFamily: fonts.display, fontSize: 34, lineHeight: 37, letterSpacing: -1.1 },
  title: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28, letterSpacing: -0.6 },
  heading: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 23, letterSpacing: -0.1 },
  body: { fontFamily: fonts.body, fontSize: 15.5, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.medium, fontSize: 15.5, lineHeight: 22 },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fonts.medium, fontSize: 12.5, lineHeight: 16, letterSpacing: 0.1 },
  /** Statistics and page numbers. */
  figure: { fontFamily: fonts.displayBold, fontSize: 28, lineHeight: 32, letterSpacing: -0.9 },
  /** What the reader wrote. */
  note: { fontFamily: fonts.italic, fontSize: 16, lineHeight: 23, letterSpacing: -0.1 },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof text;
