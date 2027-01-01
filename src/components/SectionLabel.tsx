import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/theme';

import { Txt } from './Txt';

/** A section heading, with an optional count or total at the far end. */
export function SectionLabel({
  children,
  trailing,
  style,
}: {
  children: string;
  trailing?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.row, style]}>
      <Txt variant="heading" accessibilityRole="header">
        {children}
      </Txt>
      {trailing != null && (
        <Txt variant="small" color={colors.textDim}>
          {trailing}
        </Txt>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 },
});
