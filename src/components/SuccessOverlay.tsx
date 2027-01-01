import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { haptics } from '@/lib/haptics';
import { useLayout } from '@/lib/useLayout';
import { colors, fill, fonts, gradients } from '@/theme';

import { Glow } from './Backdrop';
import { Mascot, type MascotPose } from './Mascot';
import { Txt } from './Txt';

const MASCOT = 300;
/** In a short window the beaver is smaller, so it cannot climb over the words. */
const MASCOT_SHORT = 150;

export interface SuccessOverlayProps {
  /** One or two words, set very large: "Nice reading!" */
  title: string;
  /** The figure that was just written down: "+36 pages". */
  figure: string;
  /** A quiet last line, usually the date. */
  detail: string;
  pose?: MascotPose;
  onDone: () => void;
}

/**
 * The moment an entry goes into the diary: the screen floods orange, the
 * figure lands, and the beaver pops up from below to celebrate. It closes on
 * its own, or at a tap.
 */
export function SuccessOverlay({ title, figure, detail, pose = 'cheer', onDone }: SuccessOverlayProps) {
  const insets = useSafeAreaInsets();
  const { short } = useLayout();
  const mascot = short ? MASCOT_SHORT : MASCOT;
  const flood = useSharedValue(0);
  const words = useSharedValue(0);
  const rise = useSharedValue(MASCOT);

  useEffect(() => {
    flood.value = withTiming(1, { duration: 180, easing: Easing.out(Easing.quad) });
    words.value = withDelay(90, withSpring(1, { damping: 13, stiffness: 190 }));
    rise.value = withDelay(140, withSpring(0, { damping: 11, stiffness: 120 }));

    const thump = setTimeout(() => haptics.thump(), 230);
    const done = setTimeout(onDone, 1900);
    return () => {
      clearTimeout(thump);
      clearTimeout(done);
    };
    // runs once when the overlay is shown
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const floodStyle = useAnimatedStyle(() => ({ opacity: flood.value }));
  const wordsStyle = useAnimatedStyle(() => ({
    opacity: words.value,
    transform: [{ translateY: 24 * (1 - words.value) }, { scale: 0.9 + 0.1 * words.value }],
  }));
  const riseStyle = useAnimatedStyle(() => ({ transform: [{ translateY: rise.value }] }));

  return (
    <Pressable
      onPress={onDone}
      style={styles.root}
      accessibilityLiveRegion="polite"
      accessibilityLabel={`${title} ${figure}, ${detail}`}>
      <Animated.View style={[styles.flood, floodStyle]}>
        <LinearGradient colors={gradients.orange} style={fill} />
        <Glow color={colors.white} strength={0.34} size={560} style={styles.glow} />
      </Animated.View>
      {/* the orange fills the glass edge to edge; the words keep inside the safe area */}
      <Animated.View
        style={[
          styles.words,
          {
            paddingTop: insets.top + (short ? 20 : 72),
            paddingLeft: insets.left + 24,
            paddingRight: insets.right + 24,
          },
          wordsStyle,
        ]}>
        <Txt style={[styles.title, short && styles.titleShort]}>{title}</Txt>
        <View style={styles.figure}>
          <Txt variant="title" color={colors.onWhite}>
            {figure}
          </Txt>
        </View>
        <Txt variant="bodyStrong" color="rgba(255,255,255,0.88)">
          {detail}
        </Txt>
      </Animated.View>
      {/* it rises from the bottom edge of the screen, as if from under the desk */}
      <Animated.View style={[styles.mascot, { bottom: -mascot * 0.11 }, riseStyle]}>
        <Mascot pose={pose} height={mascot} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { ...fill, zIndex: 10, alignItems: 'center', overflow: 'hidden' },
  flood: fill,
  glow: { alignSelf: 'center', bottom: -170 },
  words: { alignItems: 'center', gap: 14 },
  title: {
    fontFamily: fonts.displayBold,
    fontSize: 52,
    lineHeight: 56,
    letterSpacing: -2,
    color: colors.white,
    textAlign: 'center',
  },
  titleShort: { fontSize: 38, lineHeight: 42, letterSpacing: -1.4 },
  figure: {
    backgroundColor: colors.white,
    borderRadius: 999,
    paddingHorizontal: 22,
    paddingVertical: 10,
    transform: [{ rotate: '-3deg' }],
  },
  mascot: { position: 'absolute' },
});
