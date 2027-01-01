import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts } from '@/theme';

import { Txt } from './Txt';

/** A rubber-stamp impression: double frame, typewriter capitals, set slightly askew. */
export function Stamp({
  lines,
  color = colors.stamp,
  rotate = -5,
  scale = 1,
  style,
}: {
  lines: string[];
  color?: string;
  rotate?: number;
  scale?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[styles.outer, { borderColor: color, transform: [{ rotate: `${rotate}deg` }] }, style]}>
      <View style={[styles.inner, { borderColor: color }]}>
        {lines.map((line, i) => (
          <Txt
            key={i}
            color={color}
            style={[
              styles.text,
              { fontSize: (i === 0 ? 13 : 11) * scale, lineHeight: (i === 0 ? 17 : 14) * scale },
            ]}>
            {line}
          </Txt>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { alignSelf: 'flex-start', borderWidth: 2, borderRadius: 6, padding: 2, opacity: 0.9 },
  inner: { borderWidth: 1, borderRadius: 3, paddingHorizontal: 9, paddingVertical: 4, alignItems: 'center' },
  text: { fontFamily: fonts.type, letterSpacing: 1.6, textTransform: 'uppercase' },
});
