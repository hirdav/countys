import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Glow, Screen } from '@/components/Backdrop';
import { Card } from '@/components/Card';
import { Columns, Grid } from '@/components/Grid';
import { MilestoneMeter } from '@/components/MilestoneMeter';
import { MonthDots } from '@/components/MonthDots';
import { Page } from '@/components/Page';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionLabel } from '@/components/SectionLabel';
import { StatTiles } from '@/components/StatTiles';
import { Txt } from '@/components/Txt';
import { WeekBars } from '@/components/WeekBars';
import { lastDays, readingDays, summarise } from '@/domain/stats';
import { useLayout } from '@/lib/useLayout';
import { useLibrary } from '@/store/library';
import { useToday } from '@/store/useToday';
import { colors } from '@/theme';

export default function TallyScreen() {
  const { roomy, wide } = useLayout();
  const readings = useLibrary((state) => state.readings);
  const sessions = useLibrary((state) => state.sessions);
  const today = useToday();

  const summary = useMemo(() => summarise(readings, sessions, today), [readings, sessions, today]);
  const week = useMemo(() => lastDays(sessions, today, 7), [sessions, today]);
  const daysRead = useMemo(() => readingDays(sessions), [sessions]);

  const counts = [
    { label: 'Days read', value: `${summary.readingDays}` },
    { label: 'Finished', value: `${summary.finished}` },
    { label: 'On the desk', value: `${summary.inProgress}` },
  ];
  const streaks = [
    { label: 'Streak now', value: `${summary.streak}`, unit: summary.streak === 1 ? 'day' : 'days' },
    { label: 'Longest', value: `${summary.longestStreak}`, unit: summary.longestStreak === 1 ? 'day' : 'days' },
  ];

  const weekChart = (
    <View>
      <SectionLabel trailing={`${summary.pagesThisWeek} pp`} style={styles.section}>
        The last seven days
      </SectionLabel>
      <Card style={styles.card}>
        <WeekBars days={week} height={roomy ? 208 : 112} />
      </Card>
    </View>
  );
  const month = (
    <View>
      <SectionLabel style={styles.section}>Reading days</SectionLabel>
      <Card style={styles.card}>
        <MonthDots readDays={daysRead} today={today} />
      </Card>
    </View>
  );

  return (
    <Screen aboveTabBar>
      <Glow size={520} strength={0.26} style={styles.glow} />
      <Page
        bottomSpace={40}
        header={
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
        }>
        {wide ? (
          // the big count, with the smaller ones stacked to its height beside it
          <Columns
            stretch
            main={<MilestoneMeter totalPages={summary.totalPages} />}
            aside={
              <View style={styles.tileStack}>
                <StatTiles fillHeight columns={counts} />
                <StatTiles fillHeight columns={streaks} />
              </View>
            }
          />
        ) : (
          <>
            <MilestoneMeter totalPages={summary.totalPages} />
            <StatTiles style={styles.tiles} columns={counts} />
            <StatTiles style={styles.tiles} columns={streaks} />
          </>
        )}

        {wide ? (
          <Columns main={weekChart} aside={month} />
        ) : roomy ? (
          <Grid columns={2} gap={16}>
            {weekChart}
            {month}
          </Grid>
        ) : (
          <>
            {weekChart}
            {month}
          </>
        )}
      </Page>
    </Screen>
  );
}

const styles = StyleSheet.create({
  glow: { top: -330, alignSelf: 'center' },
  tiles: { marginTop: 10 },
  tileStack: { flex: 1, gap: 10 },
  section: { marginTop: 28, marginBottom: 12 },
  card: { paddingHorizontal: 16, paddingVertical: 18 },
});
