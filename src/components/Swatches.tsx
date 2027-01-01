import { Pressable, StyleSheet, View } from 'react-native';

import { colors, LINE } from '@/theme';

import { Icon } from './Icon';
import { Txt } from './Txt';

export interface SwatchOption<K extends string> {
  key: K;
  label: string;
  color: string;
  /** Colour of the tick drawn on top when chosen. */
  tick: string;
}

/** A row of colour pots to pick a cover or a ribbon from. */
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
    <View>
      <Txt variant="label" color={colors.inkSoft}>
        {label}
      </Txt>
      <View style={styles.row} accessibilityRole="radiogroup">
        {options.map((option) => {
          const selected = option.key === value;
          return (
            <Pressable
              key={option.key}
              onPress={() => onChange(option.key)}
              hitSlop={4}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`${label}: ${option.label}`}
              style={[styles.ring, selected && styles.ringSelected]}>
              <View style={[styles.pot, { backgroundColor: option.color }]}>
                {selected && <Icon name="check" size={16} color={option.tick} weight={3} />}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 2, marginTop: 8, marginLeft: -4 },
  ring: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: LINE,
    borderColor: 'transparent',
  },
  ringSelected: { borderColor: colors.ink },
  pot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: LINE,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
