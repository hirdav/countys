import { Text, type TextProps } from 'react-native';

import { colors, text, type TextVariant } from '@/theme';

export interface TxtProps extends TextProps {
  variant?: TextVariant;
  color?: string;
}

/** All text in the app goes through here so the three typefaces stay consistent. */
export function Txt({ variant = 'body', color = colors.ink, style, ...rest }: TxtProps) {
  return <Text maxFontSizeMultiplier={1.35} {...rest} style={[text[variant], { color }, style]} />;
}
