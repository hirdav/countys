import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { DiaryCover } from '@/components/DiaryCover';
import { LedgerCard } from '@/components/LedgerCard';
import { MonthStamps } from '@/components/MonthStamps';
import { Page } from '@/components/Page';
import { PageStack } from '@/components/PageStack';
import { SectionLabel } from '@/components/SectionLabel';
import { Sheet } from '@/components/Sheet';
import { Txt } from '@/components/Txt';
import { WeekBars } from '@/components/WeekBars';
import { lastDays, readingDays, summarise } from '@/domain/stats';
import { useLibrary } from '@/store/library';
import { useToday } from '@/store/useToday';
import { colors } from '@/theme';

const count = (n: number) => n.toLocaleString('en-US');

export default function TallyScreen() {
  const readings = useLibrary((state) => state.readings);
  const sessions = useLibrary((state) => state.sessions);
  const today = useToday();

  const summary = useMemo(() => summarise(readings, sessions, today), [readings, sessions, today]);
  const week = useMemo(() => lastDays(sessions, today, 7), [sessions, today]);
  const stampedDays = useMemo(() => readingDays(sessions), [sessions]);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <DiaryCover
        eyebrow="The tally"
        title={
          summary.totalPages === 0
            ? 'Not a page yet'
            : `${count(summary.totalPages)} ${summary.totalPages === 1 ? 'page' : 'pages'} so far`
        }
      />
      <Page bottomSpace={40}>
        <Txt variant="title">The book of everything you have read</Txt>
        <Txt variant="body" color={colors.inkSoft} style={styles.lede}>
          All your pages, bound into one volume. It gets thicker every time you write in the diary.
        </Txt>
        <PageStack totalPages={summary.totalPages} />

        <LedgerCard
          style={styles.ledger}
          columns={[
            { label: 'Pages', value: count(summary.totalPages) },
            { label: 'Days read', value: `${summary.readingDays}` },
            { label: 'Finished', value: `${summary.finished}` },
          ]}
        />
        <LedgerCard
          style={styles.ledgerSecond}
          columns={[
            { label: 'Streak now', value: `${summary.streak}`, unit: summary.streak === 1 ? 'day' : 'days' },
            { label: 'Longest', value: `${summary.longestStreak}`, unit: summary.longestStreak === 1 ? 'day' : 'days' },
            { label: 'On the desk', value: `${summary.inProgress}` },
          ]}
        />

        <SectionLabel trailing={`${summary.pagesThisWeek} pp`}>The last seven days</SectionLabel>
        <Sheet grain contentStyle={styles.card}>
          <WeekBars days={week} />
        </Sheet>

        <SectionLabel>Stamp card</SectionLabel>
        <Sheet grain contentStyle={styles.card}>
          <MonthStamps readDays={stampedDays} today={today} />
        </Sheet>
      </Page>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  lede: { marginTop: 4, marginBottom: 16 },
  ledger: { marginTop: 20 },
  ledgerSecond: { marginTop: 8 },
  card: { padding: 14 },
});
