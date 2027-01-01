import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { dayAndMonth, weekdayName } from '@/domain/dates';
import type { DayTotal } from '@/domain/stats';
import { colors, LINE } from '@/theme';

import { Txt } from './Txt';

const PLOT = 104;
const BAR = 22;

/**
 * Pages per day for the last week. One measure, so one colour; the value is
 * written only on the bar that is picked out (today until another is tapped),
 * and the sentence underneath says the same thing in words.
 */
export function WeekBars({ days }: { days: DayTotal[] }) {
  const [picked, setPicked] = useState(days.length - 1);
  const selected = Math.min(picked, days.length - 1);
  const peak = Math.max(1, ...days.map((d) => d.pages));
  const day = days[selected];

  return (
    <View>
      <View style={styles.plot}>
        {days.map((d, i) => {
          const height = d.pages === 0 ? 0 : Math.max(6, Math.round((d.pages / peak) * PLOT));
          const isPicked = i === selected;
          return (
            <Pressable
              key={d.day}
              onPress={() => setPicked(i)}
              accessibilityRole="button"
              accessibilityState={{ selected: isPicked }}
              accessibilityLabel={`${weekdayName(d.day)} ${dayAndMonth(d.day)}, ${d.pages} pages`}
              style={styles.column}>
              <Txt variant="type" style={[styles.value, !isPicked && styles.hidden]}>
                {d.pages}
              </Txt>
              {height > 0 ? (
                <View style={[styles.bar, { height }, !isPicked && styles.barRest]} />
              ) : (
                <View style={styles.nothing} />
              )}
            </Pressable>
          );
        })}
      </View>
      <View style={styles.baseline} />
      <View style={styles.axis}>
        {days.map((d, i) => (
          <View key={d.day} style={styles.column}>
            <Txt variant="label" color={i === selected ? colors.ink : colors.inkFaint}>
              {weekdayName(d.day).slice(0, 2)}
            </Txt>
          </View>
        ))}
      </View>
      <Txt variant="hand" color={colors.inkSoft} style={styles.caption}>
        {weekdayName(day.day)}, {dayAndMonth(day.day)}:{' '}
        {day.pages === 0 ? 'a day off.' : `${day.pages} ${day.pages === 1 ? 'page' : 'pages'}.`}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  plot: { flexDirection: 'row', alignItems: 'flex-end', height: PLOT + 22 },
  column: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  value: { fontSize: 13, lineHeight: 17, marginBottom: 3 },
  hidden: { opacity: 0 },
  bar: {
    width: BAR,
    backgroundColor: colors.green,
    borderWidth: LINE,
    borderBottomWidth: 0,
    borderColor: colors.ink,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  // same hue, stepped back, so the picked day reads first without a second colour
  barRest: { opacity: 0.5 },
  nothing: { width: BAR, height: 0 },
  baseline: { height: LINE, backgroundColor: colors.ink },
  axis: { flexDirection: 'row', marginTop: 6 },
  caption: { marginTop: 10 },
});
