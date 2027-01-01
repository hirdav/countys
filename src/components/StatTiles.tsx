import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/theme';

import { Card } from './Card';
import { Txt } from './Txt';

export interface StatColumn {
  label: string;
  value: string;
  /** Small word after the figure, e.g. "days". */
  unit?: string;
}

/** A row of figures, each in its own tile: the number first, what it counts underneath. */
export function StatTiles({
  columns,
  fillHeight = false,
  style,
}: {
  columns: StatColumn[];
  /** Stretch to the height on offer, figure at the top and label at the bottom. */
  fillHeight?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.row, fillHeight && styles.rowFill, style]}>
      {columns.map((column) => (
        <Card key={column.label} round={20} style={[styles.tile, fillHeight && styles.tileFill]}>
          <View style={styles.figure}>
            <Txt variant="figure" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
              {column.value}
            </Txt>
            {column.unit != null && (
              <Txt variant="small" color={colors.textDim} numberOfLines={1} style={styles.unit}>
                {column.unit}
              </Txt>
            )}
          </View>
          <Txt variant="label" color={colors.textDim} numberOfLines={1}>
            {column.label}
          </Txt>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  rowFill: { flex: 1 },
  tileFill: { justifyContent: 'space-between' },
  tile: { flex: 1, paddingHorizontal: 14, paddingVertical: 14, gap: 4 },
  figure: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  unit: { flexShrink: 1 },
});
