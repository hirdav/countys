import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Glow, Screen } from '@/components/Backdrop';
import { Card } from '@/components/Card';
import { MilestoneMeter } from '@/components/MilestoneMeter';
import { MonthDots } from '@/components/MonthDots';
import { Page } from '@/components/Page';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionLabel } from '@/components/SectionLabel';
import { StatTiles } from '@/components/StatTiles';
import { Txt } from '@/components/Txt';
import { WeekBars } from '@/components/WeekBars';
import { lastDays, readingDays, summarise } from '@/domain/stats';
import { useLibrary } from '@/store/library';
import { useToday } from '@/store/useToday';
import { colors } from '@/theme';

export default function TallyScreen() {
  const readings = useLibrary((state) => state.readings);
  const sessions = useLibrary((state) => state.sessions);
  const today = useToday();

  const summary = useMemo(() => summarise(readings, sessions, today), [readings, sessions, today]);
  const week = useMemo(() => lastDays(sessions, today, 7), [sessions, today]);
  const daysRead = useMemo(() => readingDays(sessions), [sessions]);

  return (
    <Screen>
      <Glow size={520} strength={0.26} style={styles.glow} />
      <ScreenHeader
        large
        left={
          <Txt variant="label" color={colors.textDim}>
            The tally
          </Txt>
        }
        title={summary.totalPages === 0 ? 'Not a page yet,' : 'Every page,'}
        subtitle={summary.totalPages === 0 ? 'but soon.' : 'counted up.'}
      />
      <Page bottomSpace={40}>
        <MilestoneMeter totalPages={summary.totalPages} />

        <StatTiles
          style={styles.tiles}
          columns={[
            { label: 'Days read', value: `${summary.readingDays}` },
            { label: 'Finished', value: `${summary.finished}` },
            { label: 'On the desk', value: `${summary.inProgress}` },
          ]}
        />
        <StatTiles
          style={styles.tiles}
          columns={[
            { label: 'Streak now', value: `${summary.streak}`, unit: summary.streak === 1 ? 'day' : 'days' },
            { label: 'Longest', value: `${summary.longestStreak}`, unit: summary.longestStreak === 1 ? 'day' : 'days' },
          ]}
        />

        <SectionLabel trailing={`${summary.pagesThisWeek} pp`} style={styles.section}>
          The last seven days
        </SectionLabel>
        <Card style={styles.card}>
          <WeekBars days={week} />
        </Card>

        <SectionLabel style={styles.section}>Reading days</SectionLabel>
        <Card style={styles.card}>
          <MonthDots readDays={daysRead} today={today} />
        </Card>
      </Page>
    </Screen>
  );
}

const styles = StyleSheet.create({
  glow: { top: -330, alignSelf: 'center' },
  tiles: { marginTop: 10 },
  section: { marginTop: 28, marginBottom: 12 },
  card: { paddingHorizontal: 16, paddingVertical: 18 },
});
