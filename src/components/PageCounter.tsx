import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { haptics } from '@/lib/haptics';
import { useHoldRepeat } from '@/lib/useHoldRepeat';
import { colors, fill, fonts, gradients } from '@/theme';

import { Icon, type IconName } from './Icon';

const SIZE = 62;

function StepButton({
  icon,
  primary = false,
  label,
  disabled,
  onStep,
  testID,
}: {
  icon: IconName;
  primary?: boolean;
  label: string;
  disabled: boolean;
  onStep: () => void;
  testID?: string;
}) {
  const hold = useHoldRepeat(onStep);
  return (
    <Pressable
      {...hold}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      hitSlop={6}
      testID={testID}
      style={({ pressed }) => [
        styles.step,
        !primary && styles.stepGhost,
        pressed && styles.stepPressed,
        disabled && styles.stepDisabled,
      ]}>
      {primary && <LinearGradient colors={gradients.orange} style={fill} />}
      <Icon name={icon} size={28} weight={2.4} />
    </Pressable>
  );
}

export interface PageCounterProps {
  value: number;
  max: number;
  onChange: (next: number) => void;
}

/**
 * The page counter: a big figure you can nudge with − and + (hold to run
 * through pages) or tap and type straight into.
 */
export function PageCounter({ value, max, onChange }: PageCounterProps) {
  // While the field is focused it shows exactly what was typed, so clearing it
  // to type a new number does not fight the reader with a forced "0".
  const [draft, setDraft] = useState<string | null>(null);
  const bump = useSharedValue(1);

  useEffect(() => {
    bump.value = withSequence(withTiming(1.07, { duration: 70 }), withSpring(1, { damping: 12, stiffness: 260 }));
  }, [value, bump]);

  const bumpStyle = useAnimatedStyle(() => ({ transform: [{ scale: bump.value }] }));

  const step = (by: number) => {
    const next = Math.min(Math.max(value + by, 0), max);
    if (next === value) return;
    haptics.tick();
    setDraft(null);
    onChange(next);
  };

  const onType = (raw: string) => {
    const digits = raw.replace(/[^0-9]/g, '').slice(0, 5);
    setDraft(digits);
    onChange(Math.min(digits === '' ? 0 : parseInt(digits, 10), max));
  };

  return (
    <View style={styles.row}>
      <StepButton
        icon="minus"
        label="One page back"
        disabled={value <= 0}
        onStep={() => step(-1)}
        testID="page-minus"
      />
      <Animated.View style={[styles.figureWrap, bumpStyle]}>
        <TextInput
          value={draft ?? String(value)}
          onChangeText={onType}
          onFocus={() => setDraft(String(value))}
          onBlur={() => setDraft(null)}
          keyboardType="number-pad"
          inputMode="numeric"
          returnKeyType="done"
          keyboardAppearance="dark"
          selectionColor={colors.orange}
          selectTextOnFocus
          maxLength={5}
          accessibilityLabel="Page you stopped at"
          testID="page-input"
          style={styles.figure}
        />
      </Animated.View>
      <StepButton
        icon="plus"
        primary
        label="One page forward"
        disabled={value >= max}
        onStep={() => step(1)}
        testID="page-plus"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  figureWrap: { flex: 1, maxWidth: 210, alignItems: 'center' },
  figure: {
    alignSelf: 'stretch',
    textAlign: 'center',
    fontFamily: fonts.displayBold,
    fontSize: 72,
    // Android pads custom fonts generously; a fixed box keeps the figure centred on both platforms
    height: 88,
    padding: 0,
    color: colors.text,
    letterSpacing: -3,
    outlineWidth: 0,
  },
  step: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  stepGhost: { borderWidth: 1, borderColor: colors.outline, backgroundColor: 'rgba(255,255,255,0.05)' },
  stepPressed: { opacity: 0.8, transform: [{ scale: 0.95 }] },
  stepDisabled: { opacity: 0.3 },
});
