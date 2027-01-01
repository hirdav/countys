import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { DiaryCover } from '@/components/DiaryCover';
import { DiaryEntry, MARGIN_WIDTH } from '@/components/DiaryEntry';
import { Page } from '@/components/Page';
import { Txt } from '@/components/Txt';
import { dayOfMonth, MONTHS, monthOf, relativeDay, stampDate } from '@/domain/dates';
import { groupByDay } from '@/domain/stats';
import { useLibrary } from '@/store/library';
import { useToday } from '@/store/useToday';
import { colors, covers } from '@/theme';

const shortMonth = (day: string) => MONTHS[monthOf(day).month].slice(0, 3);

export default function DiaryScreen() {
  const router = useRouter();
  const readings = useLibrary((state) => state.readings);
  const sessions = useLibrary((state) => state.sessions);
  const today = useToday();

  const days = useMemo(() => groupByDay(sessions), [sessions]);
  const byId = useMemo(() => new Map(readings.map((r) => [r.id, r])), [readings]);

  const title =
    sessions.length === 0
      ? 'Blank pages, for now'
      : `${sessions.length} ${sessions.length === 1 ? 'entry' : 'entries'} over ${days.length} ${days.length === 1 ? 'day' : 'days'}`;

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <DiaryCover eyebrow="The diary" title={title} />
      <Page bottomSpace={40}>
        {days.length === 0 ? (
          <View style={styles.empty}>
            <Txt variant="display">Nothing written yet.</Txt>
            <Txt variant="body" color={colors.inkSoft}>
              Every time you log a reading session it is written here, newest first: what you read,
              how far you got, and anything you wanted to remember.
            </Txt>
          </View>
        ) : (
          days.map((group) => (
            <View key={group.day} style={styles.day}>
              <View style={styles.dayHead}>
                <Txt variant="label" color={colors.inkSoft} style={styles.dayName}>
                  {relativeDay(group.day, today)}
                </Txt>
                <View style={styles.dayRule} />
                <Txt variant="label" color={colors.inkFaint}>
                  {group.pages > 0 ? `${group.pages} pp · ` : ''}
                  {stampDate(group.day)}
                </Txt>
              </View>
              {group.sessions.map((session, i) => {
                const reading = byId.get(session.readingId);
                return (
                  <DiaryEntry
                    key={session.id}
                    session={session}
                    margin={
                      i === 0
                        ? { top: `${dayOfMonth(group.day)}`, bottom: shortMonth(group.day) }
                        : null
                    }
                    title={reading?.title ?? 'A reading no longer on the shelf'}
                    swatch={reading ? covers[reading.cover].base : colors.paperDeep}
                    onPress={reading ? () => router.push(`/reading/${reading.id}`) : undefined}
                  />
                );
              })}
            </View>
          ))
        )}
      </Page>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  empty: { marginTop: 20, gap: 12 },
  day: { marginBottom: 14 },
  dayHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 2 },
  dayName: { minWidth: MARGIN_WIDTH - 10, color: colors.ink },
  dayRule: { flex: 1, height: 1.5, backgroundColor: colors.paperLine },
});
