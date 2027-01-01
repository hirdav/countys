import { useRouter } from 'expo-router';
import { useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { Glow, Screen } from '@/components/Backdrop';
import { Card } from '@/components/Card';
import { EntryCard } from '@/components/EntryCard';
import { Columns } from '@/components/Grid';
import { Mascot } from '@/components/Mascot';
import { MonthDots } from '@/components/MonthDots';
import { Page, type ViewRef } from '@/components/Page';
import { Pager } from '@/components/Pager';
import { Pill } from '@/components/Pill';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionLabel } from '@/components/SectionLabel';
import { SpeechBubble } from '@/components/SpeechBubble';
import { StatTiles } from '@/components/StatTiles';
import { Txt } from '@/components/Txt';
import { daySpan, relativeDay, stampDate } from '@/domain/dates';
import { DIARY_PAGE_BUDGET, pagesOfGroups } from '@/domain/paging';
import { groupByDay, readingDays, totalPagesRead } from '@/domain/stats';
import { useLayout } from '@/lib/useLayout';
import { usePager } from '@/lib/usePager';
import { useLibrary } from '@/store/library';
import { useToday } from '@/store/useToday';
import { colors, covers } from '@/theme';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default function DiaryScreen() {
  const router = useRouter();
  const { roomy, wide } = useLayout();
  const readings = useLibrary((state) => state.readings);
  const sessions = useLibrary((state) => state.sessions);
  const today = useToday();

  const days = useMemo(() => groupByDay(sessions), [sessions]);
  const daysRead = useMemo(() => readingDays(sessions), [sessions]);
  const byId = useMemo(() => new Map(readings.map((r) => [r.id, r])), [readings]);
  const empty = sessions.length === 0;

  // a page of the diary is a run of whole days, newest first
  const pages = useMemo(
    () => pagesOfGroups(days, (day) => day.sessions.length, DIARY_PAGE_BUDGET),
    [days]
  );
  const pager = usePager(Math.max(1, pages.length), sessions.length);
  const shown = pages[pager.page - 1] ?? [];
  const listTop = useRef<ViewRef>(null);

  const timeline = (
    <>
      <View ref={listTop} collapsable={false} style={styles.days}>
        {shown.map((group) => (
          <View key={group.day}>
            <View style={styles.dayHead}>
              <Txt variant="heading">{relativeDay(group.day, today)}</Txt>
              {/* older days are already named by their date, so it is not repeated */}
              <Txt variant="small" color={colors.textFaint} style={styles.dayDate}>
                {/\d/.test(relativeDay(group.day, today)) ? '' : stampDate(group.day)}
              </Txt>
              {group.pages > 0 && <Pill label={`${group.pages} pp`} tone="dark" />}
            </View>
            <View style={styles.entries}>
              {group.sessions.map((session) => {
                const reading = byId.get(session.readingId);
                return (
                  <EntryCard
                    key={session.id}
                    session={session}
                    title={reading?.title ?? 'A reading no longer on the shelf'}
                    swatch={reading ? covers[reading.cover].base : colors.textFaint}
                    onPress={reading ? () => router.push(`/reading/${reading.id}`) : undefined}
                  />
                );
              })}
            </View>
          </View>
        ))}
      </View>
      <Pager
        pager={pager}
        anchor={listTop}
        label="the diary"
        caption={shown.length > 0 ? daySpan(shown[shown.length - 1].day, shown[0].day) : undefined}
      />
    </>
  );

  return (
    <Screen aboveTabBar>
      <Glow size={520} strength={0.28} style={styles.glow} />
      <Page
        bottomSpace={40}
        header={
          <ScreenHeader
            large
            left={
              <Txt variant="label" color={colors.textDim}>
                The diary
              </Txt>
            }
            title={empty ? 'Blank pages,' : plural(sessions.length, 'entry', 'entries')}
            subtitle={empty ? 'for now.' : `over ${plural(days.length, 'day', 'days')}.`}
            accessory={!empty && <Mascot pose="write" height={roomy ? 112 : 92} />}
          />
        }>
        {empty ? (
          <View style={styles.empty}>
            <Glow size={360} strength={0.45} style={styles.emptyGlow} />
            <SpeechBubble tilt={-6} style={styles.emptyBubble}>
              I will write it all down.
            </SpeechBubble>
            <Mascot pose="write" height={roomy ? 250 : 210} float />
            <Txt variant="body" color={colors.textDim} style={styles.emptyText}>
              Every time you log a reading session it is written here, newest first: what you read,
              how far you got, and anything you wanted to remember.
            </Txt>
          </View>
        ) : wide ? (
          // the entries down the middle, the month they add up to beside them
          <Columns
            main={timeline}
            aside={
              <>
                <Card style={styles.month}>
                  <MonthDots readDays={daysRead} today={today} />
                </Card>
                <SectionLabel style={styles.section}>In the diary so far</SectionLabel>
                <StatTiles
                  columns={[
                    { label: 'Entries', value: `${sessions.length}` },
                    { label: 'Days', value: `${days.length}` },
                    { label: 'Pages', value: `${totalPagesRead(sessions)}` },
                  ]}
                />
              </>
            }
          />
        ) : (
          timeline
        )}
      </Page>
    </Screen>
  );
}

const styles = StyleSheet.create({
  glow: { top: -320, left: -260 },
  days: { gap: 24 },
  dayHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  dayDate: { flex: 1 },
  entries: { gap: 10 },
  month: { paddingHorizontal: 16, paddingVertical: 18 },
  section: { marginTop: 24, marginBottom: 12 },
  empty: { alignItems: 'center', paddingTop: 12 },
  emptyGlow: { top: 10, alignSelf: 'center' },
  emptyBubble: { alignSelf: 'center', marginRight: 120, marginBottom: -4, zIndex: 1 },
  emptyText: { textAlign: 'center', marginTop: 18, maxWidth: 360 },
});
