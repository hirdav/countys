import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

import { colors, LINE, radius } from '@/theme';

import { Grain } from './Surface';

export interface SheetProps extends ViewProps {
  color?: string;
  /** How far the flat black shadow is offset. 0 removes it. */
  offset?: number;
  round?: number;
  grain?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}

/**
 * An outlined block with a hard offset shadow, the way a cut-paper shape sits
 * on the page in a print. The shadow is a real view rather than an elevation
 * so it looks identical on Android, iOS and the web.
 */
export function Sheet({
  color = colors.paper,
  offset = 4,
  round = radius.md,
  grain = false,
  style,
  contentStyle,
  children,
  ...rest
}: SheetProps) {
  return (
    <View {...rest} style={[{ paddingRight: offset, paddingBottom: offset }, style]}>
      {offset > 0 && (
        <View style={[styles.shadow, { left: offset, top: offset, borderRadius: round }]} />
      )}
      <View style={[styles.face, { backgroundColor: color, borderRadius: round }, contentStyle]}>
        {grain && <Grain />}
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: { position: 'absolute', right: 0, bottom: 0, backgroundColor: colors.ink },
  face: { borderWidth: LINE, borderColor: colors.ink, overflow: 'hidden' },
});
