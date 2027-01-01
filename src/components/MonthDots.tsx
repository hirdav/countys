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
import { colors } from '@/theme';

import { IconButton } from './Button';
import { Txt } from './Txt';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const sameMonth = (a: MonthRef, b: MonthRef) => a.year === b.year && a.month === b.month;

/** The month as a grid of days: every day with an entry in the diary is lit orange. */
export function MonthDots({ readDays, today }: { readDays: Set<DayKey>; today: DayKey }) {
  const thisMonth = monthOf(today);
  const [shown, setShown] = useState<MonthRef>(thisMonth);
  const weeks = monthGrid(shown);
  const lit = weeks.flat().filter((day) => day != null && readDays.has(day)).length;
  const atPresent = sameMonth(shown, thisMonth);

  return (
    <View>
      <View style={styles.head}>
        <IconButton
          icon="left"
          size={36}
          accessibilityLabel="Previous month"
          onPress={() => setShown((m) => shiftMonth(m, -1))}
        />
        <Txt variant="heading">{monthTitle(shown)}</Txt>
        <IconButton
          icon="right"
          size={36}
          accessibilityLabel="Next month"
          disabled={atPresent}
          onPress={() => setShown((m) => shiftMonth(m, 1))}
        />
      </View>

      <View style={styles.week}>
        {WEEKDAYS.map((name) => (
          <View key={name} style={styles.cell}>
            <Txt variant="label" color={colors.textFaint}>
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
            return (
              <View
                key={d}
                style={styles.cell}
                accessibilityLabel={`${number}${read ? ', read' : ''}${isToday ? ', today' : ''}`}>
                <View style={[styles.day, read && styles.read, !read && isToday && styles.today]}>
                  <Txt
                    variant="label"
                    color={read ? colors.white : future ? colors.textFaint : colors.textDim}
                    style={styles.number}>
                    {number}
                  </Txt>
                </View>
              </View>
            );
          })}
        </View>
      ))}

      <Txt variant="small" color={colors.textDim} style={styles.caption}>
        {lit === 0
          ? 'No reading days this month yet.'
          : `${lit} ${lit === 1 ? 'day' : 'days'} with reading in ${monthTitle(shown)}.`}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  week: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 3 },
  day: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  read: { backgroundColor: colors.orange },
  today: { borderWidth: 1.5, borderColor: colors.white },
  number: { fontSize: 13.5 },
  caption: { marginTop: 12 },
});
