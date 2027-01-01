import { Pressable, StyleSheet } from 'react-native';

import { isHovered } from '@/lib/pressable';
import { colors, radius } from '@/theme';

import { Txt } from './Txt';

/** A small pill to choose with: quick-add amounts, and book / article / other. */
export function Chip({
  label,
  onPress,
  selected = false,
  disabled = false,
  testID,
}: {
  label: string;
  onPress: () => void;
  selected?: boolean;
  disabled?: boolean;
  testID?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={4}
      accessibilityRole="button"
      aria-selected={selected}
      aria-disabled={disabled}
      accessibilityLabel={label}
      testID={testID}
      style={(state) => [
        styles.chip,
        !selected && isHovered(state) && styles.hovered,
        selected && styles.selected,
        state.pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      <Txt variant="bodyStrong" style={styles.text}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 40,
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceHigh,
  },
  hovered: { backgroundColor: '#333333' },
  selected: { backgroundColor: colors.orange },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.35 },
  text: { fontSize: 14.5, lineHeight: 19 },
});
