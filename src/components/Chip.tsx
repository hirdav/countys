import { Pressable, StyleSheet, View } from 'react-native';

import { colors, LINE } from '@/theme';

import { Txt } from './Txt';

/** A small outlined pill: quick-add amounts, and the choice of book / article / other. */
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
      accessibilityState={{ selected, disabled }}
      accessibilityLabel={label}
      testID={testID}
      style={[styles.wrap, disabled && styles.disabled]}>
      {({ pressed }) => (
        <>
          <View style={styles.shadow} />
          <View
            style={[
              styles.face,
              selected && styles.selected,
              (pressed || selected) && styles.pressed,
            ]}>
            <Txt variant="type">{label}</Txt>
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingRight: 3, paddingBottom: 3 },
  disabled: { opacity: 0.4 },
  shadow: {
    position: 'absolute',
    left: 3,
    top: 3,
    right: 0,
    bottom: 0,
    borderRadius: 18,
    backgroundColor: colors.ink,
  },
  face: {
    borderWidth: LINE,
    borderColor: colors.ink,
    borderRadius: 18,
    backgroundColor: colors.paper,
    paddingHorizontal: 13,
    paddingTop: 8,
    paddingBottom: 5,
    minWidth: 50,
    alignItems: 'center',
  },
  selected: { backgroundColor: colors.yellow },
  pressed: { transform: [{ translateX: 2 }, { translateY: 2 }] },
});
