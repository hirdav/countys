import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { BookCard } from '@/components/BookCard';
import { DiaryCover } from '@/components/DiaryCover';
import { Icon } from '@/components/Icon';
import { InkButton } from '@/components/InkButton';
import { LedgerCard } from '@/components/LedgerCard';
import { Page } from '@/components/Page';
import { SectionLabel } from '@/components/SectionLabel';
import { Sheet } from '@/components/Sheet';
import { Txt } from '@/components/Txt';
import { dayAndMonth, weekdayName } from '@/domain/dates';
import { summarise, type Summary } from '@/domain/stats';
import { useLibrary } from '@/store/library';
import { useToday } from '@/store/useToday';
import { colors } from '@/theme';

function todayNote(summary: Summary, anythingToRead: boolean): string {
  if (!anythingToRead) return 'A fresh diary. Put something on the desk to begin.';
  if (summary.pagesToday > 0) {
    return summary.streak > 1
      ? `${summary.streak} days running. Keep the ribbon moving.`
      : 'Written down for today. Nicely done.';
  }
  if (summary.streak > 0) return `Nothing yet today. ${summary.streak} ${summary.streak === 1 ? 'day' : 'days'} in a row so far.`;
  return 'Nothing written yet today. Even a page counts.';
}

export default function ShelfScreen() {
  const router = useRouter();
  const readings = useLibrary((state) => state.readings);
  const sessions = useLibrary((state) => state.sessions);
  const today = useToday();

  const summary = useMemo(() => summarise(readings, sessions, today), [readings, sessions, today]);
  const onDesk = useMemo(() => readings.filter((r) => r.finishedAt == null), [readings]);
  const finished = useMemo(
    () =>
      readings
        .filter((r) => r.finishedAt != null)
        .sort((a, b) => (a.finishedAt! < b.finishedAt! ? 1 : -1)),
    [readings]
  );

  const addReading = () => router.push('/new');

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <DiaryCover
        eyebrow="Reading diary"
        title={`${weekdayName(today)}, ${dayAndMonth(today)}`}
        ribbons
      />
      <Page
        bottomSpace={110}
        overlay={
          readings.length > 0 && (
            <Pressable
              onPress={addReading}
              accessibilityRole="button"
              accessibilityLabel="Add a new reading"
              testID="add-reading"
              style={styles.note}>
              {({ pressed }) => (
                <Sheet
                  color={colors.yellow}
                  round={4}
                  offset={pressed ? 1 : 5}
                  contentStyle={styles.noteFace}>
                  <Icon name="plus" size={26} weight={3} />
                  <Txt variant="label">New</Txt>
                </Sheet>
              )}
            </Pressable>
          )
        }>
        <Txt variant="hand" color={colors.inkSoft} style={styles.greeting}>
          {todayNote(summary, readings.length > 0)}
        </Txt>
        <LedgerCard
          columns={[
            { label: 'Today', value: `${summary.pagesToday}`, unit: 'pp' },
            { label: 'This week', value: `${summary.pagesThisWeek}`, unit: 'pp' },
            { label: 'Streak', value: `${summary.streak}`, unit: summary.streak === 1 ? 'day' : 'days' },
          ]}
        />

        {readings.length === 0 && (
          <View style={styles.empty}>
            <Txt variant="display" style={styles.emptyTitle}>
              What are you reading?
            </Txt>
            <Txt variant="body" color={colors.inkSoft} style={styles.emptyText}>
              Add a book, an article, or anything else with pages. Each one gets its own counter, its
              own ribbon, and its own pages in this diary.
            </Txt>
            <InkButton
              label="Add your first reading"
              icon="plus"
              size="lg"
              onPress={addReading}
              testID="add-first-reading"
            />
          </View>
        )}

        {onDesk.length > 0 && (
          <>
            <SectionLabel trailing={`${onDesk.length}`}>On the desk</SectionLabel>
            <View style={styles.stack}>
              {onDesk.map((reading, i) => (
                <Animated.View key={reading.id} entering={FadeInDown.delay(i * 70).duration(320)}>
                  <BookCard
                    reading={reading}
                    onPress={() => router.push(`/reading/${reading.id}`)}
                    onLog={() => router.push(`/log/${reading.id}`)}
                  />
                </Animated.View>
              ))}
            </View>
          </>
        )}

        {readings.length > 0 && onDesk.length === 0 && (
          <Txt variant="hand" color={colors.inkSoft} style={styles.allDone}>
            Everything on the desk is finished. Time to pick the next one.
          </Txt>
        )}

        {finished.length > 0 && (
          <>
            <SectionLabel trailing={`${finished.length}`}>Back on the shelf</SectionLabel>
            <View style={styles.stack}>
              {finished.map((reading) => (
                <BookCard
                  key={reading.id}
                  reading={reading}
                  onPress={() => router.push(`/reading/${reading.id}`)}
                />
              ))}
            </View>
          </>
        )}
      </Page>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  greeting: { minHeight: 54, paddingRight: 92, marginTop: -6, marginBottom: 12 },
  stack: { gap: 8 },
  empty: { marginTop: 34, gap: 14 },
  emptyTitle: { maxWidth: 300 },
  emptyText: { marginBottom: 6 },
  allDone: { marginTop: 24 },
  note: { position: 'absolute', right: 16, bottom: 18, transform: [{ rotate: '4deg' }] },
  noteFace: { width: 66, height: 66, alignItems: 'center', justifyContent: 'center', gap: 1 },
});
