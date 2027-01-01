import { Caveat_500Medium } from '@expo-google-fonts/caveat/500Medium';
import { Caveat_700Bold } from '@expo-google-fonts/caveat/700Bold';
import { Fraunces_400Regular } from '@expo-google-fonts/fraunces/400Regular';
import { Fraunces_400Regular_Italic } from '@expo-google-fonts/fraunces/400Regular_Italic';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { Fraunces_800ExtraBold } from '@expo-google-fonts/fraunces/800ExtraBold';
import { SpecialElite_400Regular } from '@expo-google-fonts/special-elite/400Regular';
import type { TextStyle } from 'react-native';

/**
 * Three voices:
 *  - Fraunces, a soft old-style serif, for anything printed (titles, text);
 *  - Caveat, a pen hand, for anything the reader wrote or the diary "says";
 *  - Special Elite, a worn typewriter, for stamps, labels and figures.
 */
export const fontAssets = {
  Fraunces_400Regular,
  Fraunces_400Regular_Italic,
  Fraunces_600SemiBold,
  Fraunces_800ExtraBold,
  Caveat_500Medium,
  Caveat_700Bold,
  SpecialElite_400Regular,
};

export const fonts = {
  display: 'Fraunces_800ExtraBold',
  serifBold: 'Fraunces_600SemiBold',
  serif: 'Fraunces_400Regular',
  serifItalic: 'Fraunces_400Regular_Italic',
  hand: 'Caveat_500Medium',
  handBold: 'Caveat_700Bold',
  type: 'SpecialElite_400Regular',
} as const;

export const text = {
  display: { fontFamily: fonts.display, fontSize: 32, lineHeight: 36, letterSpacing: -0.4 },
  title: { fontFamily: fonts.display, fontSize: 23, lineHeight: 27, letterSpacing: -0.2 },
  heading: { fontFamily: fonts.serifBold, fontSize: 18, lineHeight: 23 },
  body: { fontFamily: fonts.serif, fontSize: 16, lineHeight: 23 },
  bodyItalic: { fontFamily: fonts.serifItalic, fontSize: 16, lineHeight: 23 },
  small: { fontFamily: fonts.serif, fontSize: 13.5, lineHeight: 19 },
  hand: { fontFamily: fonts.hand, fontSize: 22, lineHeight: 27 },
  handLarge: { fontFamily: fonts.handBold, fontSize: 30, lineHeight: 34 },
  /** Typewritten capitals for labels and column heads. */
  label: { fontFamily: fonts.type, fontSize: 11.5, lineHeight: 15, letterSpacing: 1.4, textTransform: 'uppercase' },
  /** Typewritten figures and dates. */
  type: { fontFamily: fonts.type, fontSize: 14, lineHeight: 19, letterSpacing: 0.3 },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof text;
