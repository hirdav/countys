import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import type { CoverKey, RibbonKey } from '@/domain/types';
import { covers, fill, ribbons } from '@/theme';

/** A reading as a small book: its cover colour, a darker spine, and its ribbon marking the place. */
export function BookThumb({
  cover,
  ribbon,
  height = 58,
}: {
  cover: CoverKey;
  ribbon: RibbonKey;
  height?: number;
}) {
  const style = covers[cover];
  const width = Math.round(height * 0.74);
  const tail = Math.round(height * 0.12);
  return (
    <View style={{ width, height: height + tail }}>
      <View style={[styles.book, { width, height, backgroundColor: style.base }]}>
        <View style={[styles.spine, { backgroundColor: style.spine }]} />
        {/* light catching the top corner, which is what makes a flat shape read as an object */}
        <LinearGradient
          colors={['rgba(255,255,255,0.42)', 'rgba(255,255,255,0)', 'rgba(0,0,0,0.18)']}
          locations={[0, 0.5, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={fill}
        />
      </View>
      <View
        style={[
          styles.ribbon,
          { right: Math.round(width * 0.2), height: tail + 6, backgroundColor: ribbons[ribbon].base },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  book: {
    borderRadius: 8,
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.18)',
  },
  spine: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 7 },
  ribbon: {
    position: 'absolute',
    bottom: 0,
    width: 7,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
});
