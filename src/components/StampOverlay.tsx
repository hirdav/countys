import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { haptics } from '@/lib/haptics';
import { colors, fill } from '@/theme';

import { Stamp } from './Stamp';

const DROP_MS = 170;

/**
 * The moment an entry goes into the diary: a rubber stamp comes down on the
 * page with a thump, rocks once, and leaves its mark.
 */
export function StampOverlay({ lines, onDone }: { lines: string[]; onDone: () => void }) {
  const scale = useSharedValue(2.6);
  const opacity = useSharedValue(0);
  const tilt = useSharedValue(-14);
  const veil = useSharedValue(0);

  useEffect(() => {
    veil.value = withTiming(0.92, { duration: 140 });
    opacity.value = withTiming(1, { duration: 90 });
    scale.value = withSequence(
      withTiming(0.94, { duration: DROP_MS, easing: Easing.in(Easing.cubic) }),
      withSpring(1, { damping: 9, stiffness: 320 })
    );
    tilt.value = withSequence(
      withTiming(-7, { duration: DROP_MS }),
      withDelay(20, withSpring(-5, { damping: 6, stiffness: 240 }))
    );

    const thump = setTimeout(() => haptics.thump(), DROP_MS - 20);
    const done = setTimeout(onDone, 1150);
    return () => {
      clearTimeout(thump);
      clearTimeout(done);
    };
    // runs once when the stamp is shown
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const veilStyle = useAnimatedStyle(() => ({ opacity: veil.value }));
  const stampStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }, { rotate: `${tilt.value}deg` }],
  }));

  return (
    <View style={styles.root} accessibilityLiveRegion="polite" accessibilityLabel={lines.join(', ')}>
      <Animated.View style={[styles.veil, veilStyle]} />
      <Animated.View style={stampStyle}>
        <Stamp lines={lines} rotate={0} scale={2.5} style={styles.stamp} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { ...fill, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  // The veil is the first child and carries no zIndex, so the stamp lands on top of it.
  veil: { ...fill, backgroundColor: colors.paper },
  stamp: { alignSelf: 'center', borderWidth: 4, borderRadius: 10, padding: 4 },
});
