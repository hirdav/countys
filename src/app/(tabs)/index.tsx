import { useRouter } from 'expo-router';
import { useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Glow, Screen } from '@/components/Backdrop';
import { BookCard } from '@/components/BookCard';
import { IconButton, PillButton } from '@/components/Button';
import { Card } from '@/components/Card';
import { Columns, Grid } from '@/components/Grid';
import { Mascot } from '@/components/Mascot';
import { Page, type ViewRef } from '@/components/Page';
import { Pager } from '@/components/Pager';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionLabel } from '@/components/SectionLabel';
import { SpeechBubble } from '@/components/SpeechBubble';
import { StatTiles } from '@/components/StatTiles';
import { Txt } from '@/components/Txt';
import { WeekBars } from '@/components/WeekBars';
import { dayAndMonth, weekdayName } from '@/domain/dates';
import { pageCount, pageOf, READINGS_PER_PAGE } from '@/domain/paging';
import { lastDays, summarise, type Summary } from '@/domain/stats';
import { useLayout } from '@/lib/useLayout';
import { usePager } from '@/lib/usePager';
import { useLibrary } from '@/store/library';
import { useToday } from '@/store/useToday';
import { colors } from '@/theme';

const pages = (n: number) => `${n} ${n === 1 ? 'page' : 'pages'}`;
const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;

/** `7–12 of 14`: which readings of a shelf one page of it holds. */
const rangeOf = (page: number, shown: number, total: number) => {
  const first = (page - 1) * READINGS_PER_PAGE + 1;
  return `${first}–${first + shown - 1} of ${total}`;
};

/** The two-tone headline: what today looks like, then what to make of it. */
function headline(summary: Summary, anythingToRead: boolean): [string, string] {
  if (!anythingToRead) return ['Hello, reader.', 'What are you reading?'];
  if (summary.pagesToday > 0) {
    return [`${pages(summary.pagesToday)} today.`, summary.streak > 1 ? `${days(summary.streak)} running.` : 'Nicely done.'];
  }
  return ['Ready for', 'a few pages?'];
}

/** What the beaver has to say about it. */
function beaverSays(summary: Summary): string {
  if (summary.pagesToday > 0) return 'Written down for today. See you tomorrow?';
  if (summary.streak > 0) return `${days(summary.streak)} in a row so far. One page keeps it going.`;
  return 'Nothing written yet today. Even a page counts.';
}

export default function ShelfScreen() {
  const router = useRouter();
  const { nav, roomy, wide, mainWidth } = useLayout();
  const readings = useLibrary((state) => state.readings);
  const sessions = useLibrary((state) => state.sessions);
  const today = useToday();

  const summary = useMemo(() => summarise(readings, sessions, today), [readings, sessions, today]);
  const week = useMemo(() => lastDays(sessions, today, 7), [sessions, today]);
  const onDesk = useMemo(() => readings.filter((r) => r.finishedAt == null), [readings]);
  const finished = useMemo(
    () =>
      readings
        .filter((r) => r.finishedAt != null)
        .sort((a, b) => (a.finishedAt! < b.finishedAt! ? 1 : -1)),
    [readings]
  );

  // each shelf turns its own pages, so each keeps its own place in the address
  const deskPager = usePager(pageCount(onDesk.length, READINGS_PER_PAGE), onDesk.length, 'desk');
  const shelfPager = usePager(pageCount(finished.length, READINGS_PER_PAGE), finished.length, 'shelf');
  const deskShown = pageOf(onDesk, deskPager.page, READINGS_PER_PAGE);
  const shelfShown = pageOf(finished, shelfPager.page, READINGS_PER_PAGE);
  const deskTop = useRef<ViewRef>(null);
  const shelfTop = useRef<ViewRef>(null);

  const addReading = () => router.push('/new');
  const [title, subtitle] = headline(summary, readings.length > 0);
  // cards go two to a row once each would still be as wide as a phone's
  const perRow = mainWidth >= 680 ? 2 : 1;

  const todayCards = (
    <>
      <Card round={30} style={styles.hero}>
        <Glow size={300} strength={0.55} style={styles.heroGlow} />
        <SpeechBubble tilt={-4} style={styles.heroBubble}>
          {beaverSays(summary)}
        </SpeechBubble>
        <View style={styles.heroMascot}>
          <Mascot pose="peek" height={124} />
        </View>
      </Card>

      <StatTiles
        style={styles.stats}
        columns={[
          { label: 'Today', value: `${summary.pagesToday}`, unit: 'pp' },
          { label: 'This week', value: `${summary.pagesThisWeek}`, unit: 'pp' },
          { label: 'Streak', value: `${summary.streak}`, unit: summary.streak === 1 ? 'day' : 'days' },
        ]}
      />
    </>
  );

  const shelves = (
    <>
      {onDesk.length > 0 && (
        <View ref={deskTop} collapsable={false} style={styles.section}>
          <SectionLabel trailing={`${onDesk.length}`} style={styles.sectionLabel}>
            On the desk
          </SectionLabel>
          <Grid columns={perRow}>
            {deskShown.map((reading, i) => {
              // the one to pick up first is a white card, set down slightly askew
              const featured = i === 0 && deskPager.page === 1;
              return (
                <Animated.View
                  key={reading.id}
                  entering={FadeInDown.delay(i * 70).duration(320)}
                  style={[styles.cell, featured && styles.featured]}>
                  <BookCard
                    reading={reading}
                    featured={featured}
                    onPress={() => router.push(`/reading/${reading.id}`)}
                    onLog={() => router.push(`/log/${reading.id}`)}
                  />
                </Animated.View>
              );
            })}
          </Grid>
          <Pager
            pager={deskPager}
            anchor={deskTop}
            label="the desk"
            caption={rangeOf(deskPager.page, deskShown.length, onDesk.length)}
          />
        </View>
      )}

      {onDesk.length === 0 && (
        <Txt variant="body" color={colors.textDim} style={styles.allDone}>
          Everything on the desk is finished. Time to pick the next one.
        </Txt>
      )}

      {finished.length > 0 && (
        <View ref={shelfTop} collapsable={false} style={styles.section}>
          <SectionLabel trailing={`${finished.length}`} style={styles.sectionLabel}>
            Back on the shelf
          </SectionLabel>
          <Grid columns={perRow}>
            {shelfShown.map((reading) => (
              <BookCard
                key={reading.id}
                reading={reading}
                onPress={() => router.push(`/reading/${reading.id}`)}
              />
            ))}
          </Grid>
          <Pager
            pager={shelfPager}
            anchor={shelfTop}
            label="the shelf"
            caption={rangeOf(shelfPager.page, shelfShown.length, finished.length)}
          />
        </View>
      )}
    </>
  );

  return (
    <Screen aboveTabBar>
      <Glow size={520} strength={0.3} style={styles.glow} />
      <Page
        bottomSpace={40}
        header={
          <ScreenHeader
            large
            title={title}
            subtitle={subtitle}
            left={
              <View>
                <Txt variant="label" color={colors.textDim}>
                  Reading diary
                </Txt>
                <Txt variant="bodyStrong">
                  {weekdayName(today)}, {dayAndMonth(today)}
                </Txt>
              </View>
            }
            right={
              // beside a side navigation the button to add a reading is already there
              nav === 'bar' &&
              readings.length > 0 && (
                <IconButton
                  icon="plus"
                  tone="white"
                  size={46}
                  onPress={addReading}
                  accessibilityLabel="Add a new reading"
                  testID="add-reading"
                />
              )
            }
          />
        }>
        {readings.length === 0 ? (
          <View style={styles.empty}>
            <Glow size={380} strength={0.5} style={styles.emptyGlow} />
            <SpeechBubble tilt={-6} style={styles.emptyBubble}>
              Hi! I keep your place.
            </SpeechBubble>
            <Mascot pose="hello" height={roomy ? 270 : 230} float />
            <Txt variant="body" color={colors.textDim} style={styles.emptyText}>
              Add a book, an article, or anything else with pages. Each one gets its own counter and
              its own pages in this diary.
            </Txt>
            <PillButton
              label="Add your first reading"
              icon="plus"
              size="lg"
              onPress={addReading}
              style={[styles.emptyButton, roomy && styles.emptyButtonRoomy]}
              testID="add-first-reading"
            />
          </View>
        ) : wide ? (
          // with room to spare, the shelf takes the middle and today sits beside it
          <Columns
            main={<View style={styles.mainColumn}>{shelves}</View>}
            aside={
              <>
                {todayCards}
                <SectionLabel trailing={`${summary.pagesThisWeek} pp`} style={styles.asideLabel}>
                  The last seven days
                </SectionLabel>
                <Card style={styles.weekCard}>
                  <WeekBars days={week} />
                </Card>
              </>
            }
          />
        ) : (
          <>
            {todayCards}
            {shelves}
          </>
        )}
      </Page>
    </Screen>
  );
}

const styles = StyleSheet.create({
  glow: { top: -300, right: -240 },
  hero: { height: 132, justifyContent: 'center', paddingLeft: 18 },
  heroGlow: { right: -90, bottom: -170 },
  heroBubble: { maxWidth: '52%' },
  heroMascot: { position: 'absolute', right: 10, bottom: 0 },
  stats: { marginTop: 10 },
  section: { marginTop: 28 },
  sectionLabel: { marginBottom: 12 },
  asideLabel: { marginTop: 28, marginBottom: 12 },
  // the first heading of a column starts level with the card beside it
  mainColumn: { marginTop: -24 },
  cell: { flexGrow: 1 },
  featured: { transform: [{ rotate: '-1.2deg' }] },
  weekCard: { paddingHorizontal: 16, paddingVertical: 18 },
  allDone: { marginTop: 24 },
  empty: { alignItems: 'center', paddingTop: 8 },
  emptyGlow: { top: 20, alignSelf: 'center' },
  emptyBubble: { alignSelf: 'center', marginRight: 130, marginBottom: -6, zIndex: 1 },
  emptyText: { textAlign: 'center', marginTop: 18, maxWidth: 360 },
  emptyButton: { alignSelf: 'stretch', marginTop: 22 },
  emptyButtonRoomy: { alignSelf: 'center', minWidth: 300 },
});
