import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

import { Txt } from './Txt';

export interface SwatchOption<K extends string> {
  key: K;
  label: string;
  color: string;
}

/** A row of colour dots to pick a cover or a ribbon from. */
export function Swatches<K extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: SwatchOption<K>[];
  value: K;
  onChange: (key: K) => void;
}) {
  return (
    <View style={styles.wrap}>
      <Txt variant="label" color={colors.textDim} style={styles.label}>
        {label}
      </Txt>
      <View style={styles.row} accessibilityRole="radiogroup">
        {options.map((option) => {
          const selected = option.key === value;
          return (
            <Pressable
              key={option.key}
              onPress={() => onChange(option.key)}
              hitSlop={3}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`${label}: ${option.label}`}
              style={[styles.ring, selected && styles.ringSelected]}>
              <View style={[styles.dot, { backgroundColor: option.color }]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  label: { marginLeft: 6 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  ring: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  ringSelected: { borderColor: colors.white },
  dot: { width: 24, height: 24, borderRadius: 12 },
});
