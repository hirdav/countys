import { useId } from 'react';
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useKeyboardShown } from '@/lib/useKeyboardShown';
import { useLayout } from '@/lib/useLayout';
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

/**
 * The black page every screen sits on, and the one place that keeps a screen
 * inside the safe area. Everything a screen draws stays clear of the status
 * bar, notches, rounded corners and the system navigation bar; only the page
 * colour and the glows behind it reach the edges of the glass.
 *
 * Set `aboveTabBar` on the screens of a tab: the tab bar stands on the bottom
 * edge and clears it for them.
 */
export function Screen({
  style,
  children,
  aboveTabBar = false,
  ...rest
}: ViewProps & { aboveTabBar?: boolean }) {
  const insets = useSafeAreaInsets();
  const { nav } = useLayout();
  const keyboardShown = useKeyboardShown();
  // the tab bar, when it is showing, and the keyboard, when it is up, each cover the bottom edge themselves
  const bottomCovered = (aboveTabBar && nav === 'bar') || keyboardShown;
  const safe = {
    paddingTop: insets.top,
    paddingRight: insets.right,
    paddingBottom: bottomCovered ? 0 : insets.bottom,
    // the side navigation, when it is showing, stands on the left edge and clears it
    paddingLeft: nav === 'bar' ? insets.left : 0,
  };

  return (
    <View {...rest} style={[styles.screen, safe, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  glow: { position: 'absolute', pointerEvents: 'none' },
  screen: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
});
