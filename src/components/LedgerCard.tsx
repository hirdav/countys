import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, LINE } from '@/theme';

import { Sheet } from './Sheet';
import { Txt } from './Txt';

export interface LedgerColumn {
  label: string;
  value: string;
  /** Small word after the figure, e.g. "days". */
  unit?: string;
}

/**
 * Figures set out like the date-due card in the back of a library book:
 * typewritten column heads, the numbers filled in by hand underneath.
 */
export function LedgerCard({
  columns,
  footnote,
  style,
}: {
  columns: LedgerColumn[];
  footnote?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Sheet grain style={style}>
      <View style={styles.row}>
        {columns.map((column, i) => (
          <View key={column.label} style={[styles.cell, i > 0 && styles.divided]}>
            <View style={styles.head}>
              <Txt variant="label" color={colors.inkSoft} numberOfLines={1}>
                {column.label}
              </Txt>
            </View>
            <View style={styles.figure}>
              <Txt variant="handLarge" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
                {column.value}
              </Txt>
              {column.unit != null && (
                <Txt variant="hand" color={colors.inkSoft} style={styles.unit} numberOfLines={1}>
                  {column.unit}
                </Txt>
              )}
            </View>
          </View>
        ))}
      </View>
      {footnote != null && (
        <View style={styles.foot}>
          <Txt variant="hand" color={colors.inkSoft}>
            {footnote}
          </Txt>
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  cell: { flex: 1 },
  divided: { borderLeftWidth: LINE, borderColor: colors.ink },
  head: {
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 5,
    borderBottomWidth: 1.5,
    borderColor: colors.ink,
    backgroundColor: colors.paperDeep,
  },
  figure: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 5,
    paddingHorizontal: 10,
    paddingTop: 6,
    paddingBottom: 6,
    minHeight: 48,
  },
  unit: { fontSize: 19, lineHeight: 24 },
  foot: {
    borderTopWidth: 1.5,
    borderColor: colors.ink,
    borderStyle: 'dashed',
    paddingHorizontal: 12,
    paddingTop: 7,
    paddingBottom: 8,
  },
});
