import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { isHovered } from '@/lib/pressable';
import { colors, fill, gradients, radius } from '@/theme';

import { Glow } from './Backdrop';
import { Icon, type IconName } from './Icon';
import { Txt } from './Txt';

export type ButtonTone = 'orange' | 'white' | 'ghost' | 'danger';

const HEIGHT = { sm: 38, md: 48, lg: 58 } as const;

const FOREGROUND: Record<ButtonTone, string> = {
  orange: colors.white,
  white: colors.onWhite,
  ghost: colors.text,
  danger: colors.danger,
};

export interface PillButtonProps {
  label: string;
  onPress: () => void;
  tone?: ButtonTone;
  icon?: IconName;
  disabled?: boolean;
  /** `lg` is the main action of a page; `sm` sits inline. */
  size?: keyof typeof HEIGHT;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

/**
 * The button. Orange is the one thing to do on a page: it is lit from below,
 * as if the glow behind the screen were leaking through it.
 */
export function PillButton({
  label,
  onPress,
  tone = 'orange',
  icon,
  disabled = false,
  size = 'md',
  style,
  accessibilityLabel,
  testID,
}: PillButtonProps) {
  const height = HEIGHT[size];
  const color = FOREGROUND[tone];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      testID={testID}
      style={(state) => [
        styles.pill,
        { height, paddingHorizontal: size === 'sm' ? 16 : 24 },
        tone === 'white' && styles.white,
        tone === 'ghost' && styles.ghost,
        tone === 'danger' && styles.danger,
        isHovered(state) && (tone === 'ghost' || tone === 'danger' ? styles.hoverOutlined : styles.hoverFilled),
        state.pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}>
      {tone === 'orange' && (
        <>
          <LinearGradient colors={gradients.orange} style={styles.fill} />
          <Glow
            color={colors.white}
            strength={0.55}
            size={height * 3}
            style={{ bottom: -height * 2.35, alignSelf: 'center' }}
          />
        </>
      )}
      {icon && <Icon name={icon} color={color} size={size === 'sm' ? 16 : 19} />}
      <Txt
        variant={size === 'sm' ? 'label' : 'bodyStrong'}
        color={color}
        numberOfLines={1}
        style={size === 'lg' && styles.large}>
        {label}
      </Txt>
    </Pressable>
  );
}

export type IconButtonTone = 'ghost' | 'orange' | 'white' | 'onWhite';

export interface IconButtonProps {
  icon: IconName;
  onPress: () => void;
  accessibilityLabel: string;
  tone?: IconButtonTone;
  size?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** A circular icon button: back, close, edit, the pen on a book card. */
export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  tone = 'ghost',
  size = 44,
  disabled = false,
  style,
  testID,
}: IconButtonProps) {
  const color = tone === 'white' || tone === 'onWhite' ? colors.onWhite : colors.white;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      testID={testID}
      style={(state) => [
        styles.round,
        { width: size, height: size, borderRadius: size / 2 },
        tone === 'ghost' && styles.roundGhost,
        tone === 'white' && styles.white,
        tone === 'onWhite' && styles.roundOnWhite,
        isHovered(state) && (tone === 'ghost' ? styles.hoverOutlined : styles.hoverFilled),
        state.pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}>
      {tone === 'orange' && <LinearGradient colors={gradients.orange} style={styles.fill} />}
      <Icon name={icon} color={color} size={Math.round(size * 0.46)} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill,
  white: { backgroundColor: colors.white },
  ghost: { borderWidth: 1, borderColor: colors.outline, backgroundColor: 'rgba(255,255,255,0.04)' },
  danger: { borderWidth: 1, borderColor: 'rgba(255,107,94,0.5)' },
  hoverFilled: { opacity: 0.9 },
  hoverOutlined: { backgroundColor: 'rgba(255,255,255,0.12)' },
  pressed: { opacity: 0.82, transform: [{ scale: 0.985 }] },
  disabled: { opacity: 0.38 },
  large: { fontSize: 17, lineHeight: 22 },
  round: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  roundGhost: { borderWidth: 1, borderColor: colors.outline, backgroundColor: 'rgba(255,255,255,0.05)' },
  roundOnWhite: { backgroundColor: 'rgba(12,12,12,0.08)' },
});
