import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, LINE, radius } from '@/theme';

import { Icon, type IconName } from './Icon';
import { Txt } from './Txt';

const OFFSET = 4;

export interface InkButtonProps {
  label: string;
  onPress: () => void;
  color?: string;
  textColor?: string;
  icon?: IconName;
  disabled?: boolean;
  /** `lg` is the main action of a page; `sm` sits inline. */
  size?: 'sm' | 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

/** A button that sits proud of the page on a hard shadow and presses flat onto it. */
export function InkButton({
  label,
  onPress,
  color = colors.yellow,
  textColor = colors.ink,
  icon,
  disabled = false,
  size = 'md',
  style,
  accessibilityLabel,
  testID,
}: InkButtonProps) {
  const pad = size === 'lg' ? 16 : size === 'md' ? 12 : 7;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      testID={testID}
      style={[styles.wrap, disabled && styles.disabled, style]}>
      {({ pressed }) => (
        <>
          <View style={styles.shadow} />
          <View
            style={[
              styles.face,
              { backgroundColor: color, paddingVertical: pad, paddingHorizontal: pad + 6 },
              pressed && styles.pressed,
            ]}>
            {icon && <Icon name={icon} color={textColor} size={size === 'sm' ? 16 : 20} />}
            <Txt
              variant={size === 'sm' ? 'label' : 'heading'}
              color={textColor}
              numberOfLines={1}
              style={size === 'lg' && styles.large}>
              {label}
            </Txt>
          </View>
        </>
      )}
    </Pressable>
  );
}

export interface RoundButtonProps {
  icon: IconName;
  onPress: () => void;
  accessibilityLabel: string;
  color?: string;
  iconColor?: string;
  size?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  testID?: string;
}

/** A small circular icon button, for "back", "close", and the pen on a book card. */
export function RoundButton({
  icon,
  onPress,
  accessibilityLabel,
  color = colors.paper,
  iconColor = colors.ink,
  size = 42,
  disabled = false,
  style,
  testID,
}: RoundButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={[{ width: size + 3, height: size + 3 }, disabled && styles.disabled, style]}>
      {({ pressed }) => (
        <>
          <View style={[styles.roundShadow, { width: size, height: size, borderRadius: size / 2 }]} />
          <View
            style={[
              styles.round,
              { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
              pressed && styles.roundPressed,
            ]}>
            <Icon name={icon} color={iconColor} size={Math.round(size * 0.5)} />
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingRight: OFFSET, paddingBottom: OFFSET },
  disabled: { opacity: 0.45 },
  shadow: {
    position: 'absolute',
    left: OFFSET,
    top: OFFSET,
    right: 0,
    bottom: 0,
    backgroundColor: colors.ink,
    borderRadius: radius.md,
  },
  face: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: LINE,
    borderColor: colors.ink,
    borderRadius: radius.md,
  },
  pressed: { transform: [{ translateX: OFFSET - 1 }, { translateY: OFFSET - 1 }] },
  large: { fontSize: 20, lineHeight: 25 },
  roundShadow: { position: 'absolute', left: 3, top: 3, backgroundColor: colors.ink },
  round: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: LINE,
    borderColor: colors.ink,
  },
  roundPressed: { transform: [{ translateX: 2 }, { translateY: 2 }] },
});
