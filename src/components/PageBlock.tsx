import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme';

import { Ribbon } from './Ribbon';

const PAGE_GAP = 4;
const SPRING = { damping: 16, stiffness: 170, mass: 0.7 };

export interface PageBlockProps {
  /**
   * How far through, 0–1. `null` means the length is unknown: the ribbon then
   * rests at the front of the book, because any other spot would be a guess.
   */
  fraction: number | null;
  ribbonColor: string;
  height?: number;
  /** How far the ribbon hangs below the pages. */
  hang?: number;
  ribbonWidth?: number;
  bottomRadius?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * The pages of a book seen edge-on: one hairline per leaf, the part already
 * read thumbed a shade darker, and the ribbon lying where the reader stopped.
 * The ribbon slides when the fraction changes.
 */
export function PageBlock({
  fraction,
  ribbonColor,
  height = 20,
  hang = 16,
  ribbonWidth = 14,
  bottomRadius = 0,
  style,
}: PageBlockProps) {
  const [width, setWidth] = useState(0);
  const position = useSharedValue(0);
  const placed = useRef(false);

  const margin = ribbonWidth / 2 + 5;
  const target =
    width === 0
      ? null
      : Math.min(Math.max((fraction ?? 0) * width, margin), Math.max(margin, width - margin));
  const anyRead = fraction != null && fraction > 0;

  useEffect(() => {
    if (target == null) return;
    // the first placement must not animate in from the left edge
    position.value = placed.current ? withSpring(target, SPRING) : target;
    placed.current = true;
  }, [target, position]);

  const readStyle = useAnimatedStyle(() => ({ width: position.value }));
  const ribbonStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: position.value - ribbonWidth / 2 }],
  }));

  const leaves = useMemo(() => {
    let d = '';
    for (let x = PAGE_GAP; x < width; x += PAGE_GAP) d += `M${x} 0V${height}`;
    return d;
  }, [width, height]);

  return (
    <View style={[{ height }, style]} onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}>
      <View
        style={[
          StyleSheet.absoluteFill,
          styles.block,
          { borderBottomLeftRadius: bottomRadius, borderBottomRightRadius: bottomRadius },
        ]}>
        {target != null && anyRead && <Animated.View style={[styles.read, readStyle]} />}
        {width > 0 && (
          <Svg width={width} height={height}>
            <Path d={leaves} stroke={colors.ink} strokeOpacity={0.26} strokeWidth={1} />
          </Svg>
        )}
      </View>
      {target != null && (
        <Animated.View style={[styles.ribbon, ribbonStyle]}>
          <Ribbon color={ribbonColor} width={ribbonWidth} length={height + hang} />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { backgroundColor: colors.paper, overflow: 'hidden' },
  read: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: colors.paperRead },
  ribbon: { position: 'absolute', left: 0, top: 0, pointerEvents: 'none' },
});
