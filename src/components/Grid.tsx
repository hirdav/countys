import { Children, isValidElement, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { ASIDE_WIDTH, COLUMN_GAP } from '@/lib/useLayout';

/** Lays its children out in rows of `columns` equal cells. One column is a plain stack. */
export function Grid({
  columns,
  gap = 12,
  children,
  style,
}: {
  columns: number;
  gap?: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const cells = Children.toArray(children);
  return (
    <View style={[styles.grid, { marginHorizontal: -gap / 2, rowGap: gap }, style]}>
      {cells.map((cell, i) => (
        <View
          key={isValidElement(cell) && cell.key != null ? cell.key : i}
          style={[styles.cell, { width: `${100 / columns}%`, paddingHorizontal: gap / 2 }]}>
          {cell}
        </View>
      ))}
    </View>
  );
}

/** A main column with a fixed-width aside beside it: on the right, or on the left with `asideFirst`. */
export function Columns({
  main,
  aside,
  asideWidth = ASIDE_WIDTH,
  gap = COLUMN_GAP,
  asideFirst = false,
  stretch = false,
}: {
  main: ReactNode;
  aside: ReactNode;
  asideWidth?: number;
  gap?: number;
  asideFirst?: boolean;
  /** Make both columns as tall as the taller one. */
  stretch?: boolean;
}) {
  return (
    <View style={[styles.columns, { gap }, asideFirst && styles.reversed, stretch && styles.stretch]}>
      <View style={styles.main}>{main}</View>
      <View style={{ width: asideWidth }}>{aside}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { flexDirection: 'column' },
  columns: { flexDirection: 'row', alignItems: 'flex-start' },
  reversed: { flexDirection: 'row-reverse' },
  stretch: { alignItems: 'stretch' },
  main: { flex: 1, minWidth: 0 },
});
