import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { colors, gradients, radius } from '@/theme';

export type CardTone = 'dark' | 'raised' | 'white' | 'orange';

export interface CardProps extends ViewProps {
  tone?: CardTone;
  round?: number;
}

/**
 * The one container shape: a generously rounded block. Dark cards recede,
 * a white card is the thing to look at first, an orange card is a reward.
 */
export function Card({ tone = 'dark', round = radius.lg, style, children, ...rest }: CardProps) {
  if (tone === 'orange') {
    return (
      <LinearGradient
        {...rest}
        colors={gradients.orange}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={[styles.base, { borderRadius: round }, style]}>
        {children}
      </LinearGradient>
    );
  }
  return (
    <View {...rest} style={[styles.base, styles[tone], { borderRadius: round }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { overflow: 'hidden' },
  dark: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.hairline },
  raised: { backgroundColor: colors.surfaceHigh },
  white: { backgroundColor: colors.white },
});
