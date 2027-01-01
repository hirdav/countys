import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  dayOfMonth,
  monthGrid,
  monthOf,
  monthTitle,
  shiftMonth,
  type MonthRef,
} from '@/domain/dates';
import type { DayKey } from '@/domain/types';
import { colors, fonts } from '@/theme';

import { RoundButton } from './InkButton';
import { Txt } from './Txt';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const sameMonth = (a: MonthRef, b: MonthRef) => a.year === b.year && a.month === b.month;

/**
 * A stamp card for the month: every day with an entry in the diary gets an
 * inked stamp, each one pressed at a slightly different angle.
 */
export function MonthStamps({ readDays, today }: { readDays: Set<DayKey>; today: DayKey }) {
  const thisMonth = monthOf(today);
  const [shown, setShown] = useState<MonthRef>(thisMonth);
  const weeks = monthGrid(shown);
  const stamped = weeks.flat().filter((day) => day != null && readDays.has(day)).length;
  const atPresent = sameMonth(shown, thisMonth);

  return (
    <View>
      <View style={styles.head}>
        <RoundButton
          icon="left"
          size={34}
          accessibilityLabel="Previous month"
          onPress={() => setShown((m) => shiftMonth(m, -1))}
        />
        <Txt variant="heading">{monthTitle(shown)}</Txt>
        <RoundButton
          icon="right"
          size={34}
          accessibilityLabel="Next month"
          disabled={atPresent}
          onPress={() => setShown((m) => shiftMonth(m, 1))}
        />
      </View>

      <View style={styles.week}>
        {WEEKDAYS.map((name) => (
          <View key={name} style={styles.cell}>
            <Txt variant="label" color={colors.inkFaint}>
              {name}
            </Txt>
          </View>
        ))}
      </View>

      {weeks.map((week, w) => (
        <View key={w} style={styles.week}>
          {week.map((day, d) => {
            if (day == null) return <View key={d} style={styles.cell} />;
            const read = readDays.has(day);
            const isToday = day === today;
            const future = day > today;
            const number = dayOfMonth(day);
            // a steady per-day wobble, so stamps look hand-pressed but do not jump between renders
            const tilt = ((number * 37) % 17) - 8;
            return (
              <View
                key={d}
                style={styles.cell}
                accessibilityLabel={`${number}${read ? ', read' : ''}${isToday ? ', today' : ''}`}>
                <View
                  style={[
                    styles.day,
                    read && styles.stamped,
                    read && { transform: [{ rotate: `${tilt}deg` }] },
                    !read && isToday && styles.today,
                  ]}>
                  <Txt
                    style={[
                      styles.number,
                      read && styles.numberStamped,
                      future && styles.numberFuture,
                    ]}>
                    {number}
                  </Txt>
                </View>
              </View>
            );
          })}
        </View>
      ))}

      <Txt variant="hand" color={colors.inkSoft} style={styles.caption}>
        {stamped === 0
          ? 'No stamps this month yet.'
          : `${stamped} ${stamped === 1 ? 'day' : 'days'} stamped in ${monthTitle(shown)}.`}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  week: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 42 },
  day: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  stamped: { borderColor: colors.stamp, backgroundColor: 'rgba(194,52,31,0.1)' },
  today: { borderColor: colors.ink, borderStyle: 'dashed' },
  number: { fontFamily: fonts.type, fontSize: 14, lineHeight: 18, color: colors.inkSoft, marginTop: 2 },
  numberStamped: { color: colors.stamp },
  numberFuture: { color: colors.paperLine },
  caption: { marginTop: 8 },
});
