import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { dayAndMonth, weekdayName } from '@/domain/dates';
import type { DayTotal } from '@/domain/stats';
import { colors } from '@/theme';

import { Txt } from './Txt';


/**
 * Pages per day for the last week. One measure, so one colour: the bar that is
 * picked out (today until another is tapped) is lit, the rest are the same
 * orange turned down. Its value is written above it, and the sentence
 * underneath says the same thing in words.
 */
export function WeekBars({ days, height: plot = 112 }: { days: DayTotal[]; /** Height of the tallest bar. */ height?: number }) {
  const [picked, setPicked] = useState(days.length - 1);
  const selected = Math.min(picked, days.length - 1);
  const peak = Math.max(1, ...days.map((d) => d.pages));
  const day = days[selected];

  return (
    <View>
      <View style={[styles.plot, { height: plot + 24 }]}>
        {days.map((d, i) => {
          const height = d.pages === 0 ? 0 : Math.max(8, Math.round((d.pages / peak) * plot));
          const isPicked = i === selected;
          return (
            <Pressable
              key={d.day}
              onPress={() => setPicked(i)}
              accessibilityRole="button"
              aria-selected={isPicked}
              accessibilityLabel={`${weekdayName(d.day)} ${dayAndMonth(d.day)}, ${d.pages} pages`}
              style={styles.column}>
              <Txt variant="label" style={[styles.value, !isPicked && styles.hidden]}>
                {d.pages}
              </Txt>
              {height > 0 ? (
                <View style={[styles.bar, { height }, !isPicked && styles.barRest]} />
              ) : (
                <View style={[styles.nothing, isPicked && styles.nothingPicked]} />
              )}
            </Pressable>
          );
        })}
      </View>
      <View style={styles.baseline} />
      <View style={styles.axis}>
        {days.map((d, i) => (
          <View key={d.day} style={styles.column}>
            <Txt variant="label" color={i === selected ? colors.text : colors.textFaint}>
              {weekdayName(d.day).slice(0, 2)}
            </Txt>
          </View>
        ))}
      </View>
      <Txt variant="small" color={colors.textDim} style={styles.caption}>
        {weekdayName(day.day)}, {dayAndMonth(day.day)}:{' '}
        {day.pages === 0 ? 'a day off.' : `${day.pages} ${day.pages === 1 ? 'page' : 'pages'}.`}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  plot: { flexDirection: 'row', alignItems: 'flex-end' },
  column: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  value: { marginBottom: 5 },
  hidden: { opacity: 0 },
  // as wide as a phone's bars at least, a little wider where the chart has room
  bar: {
    width: '44%',
    minWidth: 24,
    maxWidth: 40,
    backgroundColor: colors.orange,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  barRest: { backgroundColor: 'rgba(244,96,28,0.36)' },
  nothing: { width: '44%', minWidth: 24, maxWidth: 40, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.14)', marginBottom: 2 },
  nothingPicked: { backgroundColor: colors.orange },
  baseline: { height: 1, backgroundColor: colors.hairline },
  axis: { flexDirection: 'row', marginTop: 8 },
  caption: { marginTop: 12 },
});
