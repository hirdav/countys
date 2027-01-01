import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius } from '@/theme';

import { Txt } from './Txt';

export type PillTone = 'orange' | 'white' | 'dark' | 'outline' | 'onWhite';

const FILL: Record<PillTone, { bg: string; fg: string; border?: string }> = {
  orange: { bg: colors.orange, fg: colors.white },
  white: { bg: colors.white, fg: colors.onWhite },
  dark: { bg: colors.surfaceHigh, fg: colors.text },
  outline: { bg: 'transparent', fg: colors.textDim, border: colors.outline },
  onWhite: { bg: 'rgba(12,12,12,0.08)', fg: colors.onWhite },
};

/** A small rounded tag for a figure or a state: "+24", "43%", "Finished". */
export function Pill({
  label,
  tone = 'dark',
  style,
}: {
  label: string;
  tone?: PillTone;
  style?: StyleProp<ViewStyle>;
}) {
  const fill = FILL[tone];
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: fill.bg },
        fill.border != null && { borderWidth: 1, borderColor: fill.border },
        style,
      ]}>
      <Txt variant="label" color={fill.fg} numberOfLines={1}>
        {label}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
});
