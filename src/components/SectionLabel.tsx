import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/theme';

import { Txt } from './Txt';

/** A typewritten heading with a ruled line running out to the margin. */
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
    <View style={[styles.row, style]} accessibilityRole="header">
      <Txt variant="label" color={colors.inkSoft}>
        {children}
      </Txt>
      <View style={styles.rule} />
      {trailing != null && (
        <Txt variant="label" color={colors.inkFaint}>
          {trailing}
        </Txt>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 26, marginBottom: 12 },
  rule: { flex: 1, height: 1.5, backgroundColor: colors.paperLine },
});
