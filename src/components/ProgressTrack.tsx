import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { colors, fill } from '@/theme';

/**
 * How far through a reading the bookmark is: a dim channel that fills with
 * orange from the left. Springs to its new length when the page changes.
 */
export function ProgressTrack({
  fraction,
  height = 10,
  onWhite = false,
}: {
  /** 0–1. */
  fraction: number;
  height?: number;
  /** Draw the empty channel for a white card instead of a dark one. */
  onWhite?: boolean;
}) {
  const clamped = Math.min(Math.max(fraction, 0), 1);
  const progress = useSharedValue(clamped);

  useEffect(() => {
    progress.value = withSpring(clamped, { damping: 18, stiffness: 140 });
  }, [clamped, progress]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      style={[
        styles.track,
        { height, borderRadius: height / 2 },
        onWhite && styles.trackOnWhite,
      ]}>
      <Animated.View
        style={[styles.fill, { borderRadius: height / 2, minWidth: clamped > 0 ? height : 0 }, fillStyle]}>
        <LinearGradient
          colors={[colors.orangeLight, colors.orange]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={fill}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { backgroundColor: 'rgba(255,255,255,0.12)', overflow: 'hidden' },
  trackOnWhite: { backgroundColor: 'rgba(12,12,12,0.10)' },
  fill: { height: '100%', overflow: 'hidden' },
});
