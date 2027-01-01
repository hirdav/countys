import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/theme';

import { Txt } from './Txt';

/** What the beaver says: a small orange note, set slightly askew. */
export function SpeechBubble({
  children,
  tilt = -5,
  tone = 'orange',
  style,
}: {
  children: string;
  tilt?: number;
  tone?: 'orange' | 'white';
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        styles.bubble,
        tone === 'white' && styles.white,
        { transform: [{ rotate: `${tilt}deg` }] },
        style,
      ]}>
      <Txt variant="label" color={tone === 'white' ? colors.onWhite : colors.white} style={styles.text}>
        {children}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    alignSelf: 'flex-start',
    maxWidth: 210,
    backgroundColor: colors.orange,
    borderRadius: 16,
    borderBottomLeftRadius: 5,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  white: { backgroundColor: colors.white },
  text: { fontSize: 13.5, lineHeight: 18 },
});
