import { StyleSheet, View } from 'react-native';

import { nextMilestone } from '@/domain/stats';
import { colors, fonts } from '@/theme';

import { Card } from './Card';
import { Mascot } from './Mascot';
import { Txt } from './Txt';

const TICKS = 24;

const count = (n: number) => n.toLocaleString('en-US');

/**
 * Every page ever logged, as a climb to the next round number. The row of
 * ticks fills from the left; when it is full a new, longer climb begins.
 */
export function MilestoneMeter({ totalPages }: { totalPages: number }) {
  const { target, pagesLeft, fraction } = nextMilestone(totalPages);
  const lit = Math.min(TICKS, Math.floor(fraction * TICKS + 0.0001));

  return (
    <Card tone="orange" round={30} style={styles.card}>
      <View style={styles.mascot}>
        <Mascot pose={totalPages === 0 ? 'hello' : 'cheer'} height={132} float />
      </View>
      <Txt variant="label" color="rgba(255,255,255,0.86)">
        Pages read
      </Txt>
      <Txt style={styles.figure} numberOfLines={1} adjustsFontSizeToFit>
        {count(totalPages)}
      </Txt>
      <Txt variant="bodyStrong" style={styles.next}>
        {totalPages === 0
          ? `First stop: ${count(target)} pages`
          : `${count(pagesLeft)} to go to ${count(target)}`}
      </Txt>
      <View
        style={styles.ticks}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: Math.round(fraction * 100) }}>
        {Array.from({ length: TICKS }, (_, i) => (
          <View key={i} style={[styles.tick, i < lit && styles.tickLit]} />
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: 22, paddingTop: 20, paddingBottom: 22 },
  mascot: { position: 'absolute', right: 6, top: 10 },
  figure: {
    fontFamily: fonts.displayBold,
    fontSize: 58,
    lineHeight: 64,
    letterSpacing: -2.4,
    color: colors.white,
    marginTop: 2,
    marginRight: 130,
  },
  next: { marginRight: 130 },
  ticks: { flexDirection: 'row', gap: 4, marginTop: 20 },
  tick: { flex: 1, height: 26, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.26)' },
  tickLit: { backgroundColor: colors.white },
});
