import { useId } from 'react';
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { colors } from '@/theme';

/**
 * A soft ball of light. Placed behind content it is what makes the black page
 * feel warm: an ember under a card, a sunrise behind the mascot.
 */
export function Glow({
  size = 420,
  color = colors.orange,
  strength = 0.5,
  style,
}: {
  size?: number;
  color?: string;
  /** Opacity at the centre, 0–1. */
  strength?: number;
  style?: StyleProp<ViewStyle>;
}) {
  // SVG ids are global on the web, so every glow needs its own
  const id = `glow${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View style={[styles.glow, { width: size, height: size }, style]}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={strength} />
            <Stop offset="0.4" stopColor={color} stopOpacity={strength * 0.42} />
            <Stop offset="0.75" stopColor={color} stopOpacity={strength * 0.1} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={size} height={size} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/** The black page every screen sits on. */
export function Screen({ style, children, ...rest }: ViewProps) {
  return (
    <View {...rest} style={[styles.screen, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  glow: { position: 'absolute', pointerEvents: 'none' },
  screen: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
});
