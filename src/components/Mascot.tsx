import { useEffect } from 'react';
import { Image, type ImageStyle, type StyleProp } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

/**
 * The beaver. One character drawn in six moods; each picture is a flat image
 * painted to look like a 3D render, with a transparent background.
 */
const POSES = {
  hello: { source: require('@/assets/mascot/hello.webp'), ratio: 883 / 900 },
  reading: { source: require('@/assets/mascot/reading.webp'), ratio: 838 / 900 },
  cheer: { source: require('@/assets/mascot/cheer.webp'), ratio: 790 / 900 },
  /** Head and paws only, cut flat along the bottom so it can look over the edge of a card. */
  peek: { source: require('@/assets/mascot/peek.webp'), ratio: 900 / 785 },
  sleep: { source: require('@/assets/mascot/sleep.webp'), ratio: 900 / 608 },
  write: { source: require('@/assets/mascot/write.webp'), ratio: 866 / 900 },
} as const;

export type MascotPose = keyof typeof POSES;

export function Mascot({
  pose,
  height,
  float = false,
  style,
}: {
  pose: MascotPose;
  /** Drawn height; the width follows from the picture. */
  height: number;
  /** Bob gently up and down, as if breathing. */
  float?: boolean;
  style?: StyleProp<ImageStyle>;
}) {
  const { source, ratio } = POSES[pose];
  const reduceMotion = useReducedMotion();
  const lift = useSharedValue(0);

  useEffect(() => {
    if (!float || reduceMotion) return;
    lift.value = withRepeat(
      withTiming(1, { duration: 1900, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    return () => cancelAnimation(lift);
  }, [float, reduceMotion, lift]);

  const floating = useAnimatedStyle(() => ({ transform: [{ translateY: -5 * lift.value }] }));

  return (
    <Animated.View style={[{ pointerEvents: 'none' }, floating]}>
      <Image
        source={source}
        accessibilityIgnoresInvertColors
        resizeMode="contain"
        style={[{ height, width: height * ratio }, style]}
      />
    </Animated.View>
  );
}
