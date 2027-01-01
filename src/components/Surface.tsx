import { Image, StyleSheet, View, type ViewProps } from 'react-native';

import { colors } from '@/theme';

const GRAIN = require('@/assets/textures/paper-grain.png');
const WOOD = require('@/assets/textures/wood.png');

/** A speckle laid over any flat colour so it reads as printed paper or cloth rather than a screen. */
export function Grain({ opacity = 1 }: { opacity?: number }) {
  return (
    <View style={[StyleSheet.absoluteFill, styles.untouchable]}>
      <Image source={GRAIN} resizeMode="repeat" style={[styles.fill, { opacity }]} />
    </View>
  );
}

/** The page everything is written on. */
export function Paper({ style, children, ...rest }: ViewProps) {
  return (
    <View {...rest} style={[styles.paper, style]}>
      <Grain />
      {children}
    </View>
  );
}

/** The wooden desk the diary lies on. */
export function Desk({ style, children, ...rest }: ViewProps) {
  return (
    <View {...rest} style={[styles.desk, style]}>
      <View style={[StyleSheet.absoluteFill, styles.untouchable]}>
        <Image source={WOOD} resizeMode="repeat" style={styles.fill} />
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { width: '100%', height: '100%' },
  untouchable: { pointerEvents: 'none' },
  paper: { backgroundColor: colors.paper },
  desk: { backgroundColor: colors.wood },
});
