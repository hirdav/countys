import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { colors, LINE } from '@/theme';

import { Txt } from './Txt';

const COVER = 11;
const LEAF = 4;
const MAX_LEAVES = 30;
/** Pages per drawn leaf; steps up so the stack never outgrows the screen. */
const SCALES = [5, 10, 25, 50, 100, 250, 500, 1000];

export function leafScale(totalPages: number): { perLeaf: number; leaves: number } {
  const perLeaf = SCALES.find((s) => totalPages / s <= MAX_LEAVES) ?? SCALES[SCALES.length - 1];
  return { perLeaf, leaves: Math.min(MAX_LEAVES, Math.ceil(totalPages / perLeaf)) };
}

/**
 * Everything read so far, bound into one book and seen from the side. Each
 * entry in the diary adds leaves, so the volume visibly thickens over time.
 */
export function PageStack({ totalPages }: { totalPages: number }) {
  const [width, setWidth] = useState(0);
  const { perLeaf, leaves } = leafScale(totalPages);
  const block = Math.max(leaves, 1) * LEAF + 2;
  const height = COVER * 2 + block + 26;
  const inset = LINE / 2;
  const bodyWidth = width - 10;

  let lines = '';
  for (let i = 1; i < Math.max(leaves, 1); i++) {
    const y = COVER + 1 + i * LEAF;
    lines += `M16 ${y}H${bodyWidth - 6}`;
  }

  return (
    <View onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}>
      {width > 0 && (
        <Svg width={width} height={height}>
          {/* shadow on the desk */}
          <Rect x={6} y={6} width={bodyWidth} height={COVER * 2 + block} rx={6} fill={colors.ink} />
          {/* ribbons hanging from the pages */}
          <Path
            d={`M${bodyWidth - 64} ${COVER + block} v34 l7 -7 l7 7 v-34`}
            fill={colors.yellow}
            stroke={colors.ink}
            strokeWidth={LINE}
            strokeLinejoin="round"
          />
          <Path
            d={`M${bodyWidth - 40} ${COVER + block} v26 l7 -7 l7 7 v-26`}
            fill={colors.red}
            stroke={colors.ink}
            strokeWidth={LINE}
            strokeLinejoin="round"
          />
          {/* back board, page block, front board */}
          <Rect
            x={inset}
            y={COVER + block - 2}
            width={bodyWidth - LINE}
            height={COVER + 2}
            rx={5}
            fill={colors.greenDark}
            stroke={colors.ink}
            strokeWidth={LINE}
          />
          <Rect
            x={10}
            y={COVER - 1}
            width={bodyWidth - 14}
            height={block + 2}
            fill={colors.paper}
            stroke={colors.ink}
            strokeWidth={LINE}
          />
          <Path d={lines} stroke={colors.ink} strokeOpacity={0.4} strokeWidth={1} />
          <Rect
            x={inset}
            y={inset}
            width={bodyWidth - LINE}
            height={COVER}
            rx={5}
            fill={colors.green}
            stroke={colors.ink}
            strokeWidth={LINE}
          />
        </Svg>
      )}
      <Txt variant="label" color={colors.inkSoft} style={styles.caption}>
        {totalPages === 0
          ? 'Every page you log adds a leaf'
          : `One leaf drawn for every ${perLeaf} pages`}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  caption: { marginTop: 2 },
});
