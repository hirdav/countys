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
import { colors, fonts, LINE } from '@/theme';

import { Icon, type IconName } from './Icon';

const SIZE = 62;

function StepButton({
  icon,
  color,
  label,
  disabled,
  onStep,
  testID,
}: {
  icon: IconName;
  color: string;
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
      style={[styles.step, disabled && styles.stepDisabled]}>
      {({ pressed }) => (
        <>
          <View style={styles.stepShadow} />
          <View style={[styles.stepFace, { backgroundColor: color }, pressed && styles.stepPressed]}>
            <Icon name={icon} size={30} weight={3} />
          </View>
        </>
      )}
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
        color={colors.paper}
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
          selectTextOnFocus
          maxLength={5}
          accessibilityLabel="Page you stopped at"
          testID="page-input"
          style={styles.figure}
        />
        <View style={styles.underline} />
      </Animated.View>
      <StepButton
        icon="plus"
        color={colors.yellow}
        label="One page forward"
        disabled={value >= max}
        onStep={() => step(1)}
        testID="page-plus"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  figureWrap: { flex: 1, maxWidth: 200, alignItems: 'center' },
  figure: {
    alignSelf: 'stretch',
    textAlign: 'center',
    fontFamily: fonts.display,
    fontSize: 68,
    // Android pads custom fonts generously; a fixed box keeps the figure centred on both platforms
    height: 84,
    padding: 0,
    color: colors.ink,
    letterSpacing: -1.5,
    outlineWidth: 0,
  },
  underline: { alignSelf: 'stretch', height: LINE, backgroundColor: colors.ink, marginTop: 2 },
  step: { width: SIZE + 4, height: SIZE + 4 },
  stepDisabled: { opacity: 0.35 },
  stepShadow: {
    position: 'absolute',
    left: 4,
    top: 4,
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: colors.ink,
  },
  stepFace: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: LINE,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPressed: { transform: [{ translateX: 3 }, { translateY: 3 }] },
});
