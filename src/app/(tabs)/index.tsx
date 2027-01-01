import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Glow, Screen } from '@/components/Backdrop';
import { BookCard } from '@/components/BookCard';
import { IconButton, PillButton } from '@/components/Button';
import { Card } from '@/components/Card';
import { Mascot, type MascotPose } from '@/components/Mascot';
import { Page } from '@/components/Page';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionLabel } from '@/components/SectionLabel';
import { SpeechBubble } from '@/components/SpeechBubble';
import { StatTiles } from '@/components/StatTiles';
import { Txt } from '@/components/Txt';
import { dayAndMonth, weekdayName } from '@/domain/dates';
import { summarise, type Summary } from '@/domain/stats';
import { useLibrary } from '@/store/library';
import { useToday } from '@/store/useToday';
import { colors } from '@/theme';

const pages = (n: number) => `${n} ${n === 1 ? 'page' : 'pages'}`;
const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;

/** The two-tone headline: what today looks like, then what to make of it. */
function headline(summary: Summary, anythingToRead: boolean): [string, string] {
  if (!anythingToRead) return ['Hello, reader.', 'What are you reading?'];
  if (summary.pagesToday > 0) {
    return [`${pages(summary.pagesToday)} today.`, summary.streak > 1 ? `${days(summary.streak)} running.` : 'Nicely done.'];
  }
  return ['Ready for', 'a few pages?'];
}

/** What the beaver has to say about it. */
function beaverSays(summary: Summary): { pose: MascotPose; line: string } {
  if (summary.pagesToday > 0) {
    return { pose: 'peek', line: 'Written down for today. See you tomorrow?' };
  }
  if (summary.streak > 0) {
    return { pose: 'peek', line: `${days(summary.streak)} in a row so far. One page keeps it going.` };
  }
  return { pose: 'peek', line: 'Nothing written yet today. Even a page counts.' };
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
  const [title, subtitle] = headline(summary, readings.length > 0);
  const beaver = beaverSays(summary);

  return (
    <Screen>
      <Glow size={520} strength={0.3} style={styles.glow} />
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
      <Page bottomSpace={40}>
        {readings.length === 0 ? (
          <View style={styles.empty}>
            <Glow size={380} strength={0.5} style={styles.emptyGlow} />
            <SpeechBubble tilt={-6} style={styles.emptyBubble}>
              Hi! I keep your place.
            </SpeechBubble>
            <Mascot pose="hello" height={230} float />
            <Txt variant="body" color={colors.textDim} style={styles.emptyText}>
              Add a book, an article, or anything else with pages. Each one gets its own counter and
              its own pages in this diary.
            </Txt>
            <PillButton
              label="Add your first reading"
              icon="plus"
              size="lg"
              onPress={addReading}
              style={styles.emptyButton}
              testID="add-first-reading"
            />
          </View>
        ) : (
          <>
            <Card round={30} style={styles.hero}>
              <Glow size={300} strength={0.55} style={styles.heroGlow} />
              <SpeechBubble tilt={-4} style={styles.heroBubble}>
                {beaver.line}
              </SpeechBubble>
              <View style={styles.heroMascot}>
                <Mascot pose={beaver.pose} height={124} />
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
        )}

        {onDesk.length > 0 && (
          <>
            <SectionLabel trailing={`${onDesk.length}`} style={styles.section}>
              On the desk
            </SectionLabel>
            <View style={styles.stack}>
              {onDesk.map((reading, i) => (
                <Animated.View
                  key={reading.id}
                  entering={FadeInDown.delay(i * 70).duration(320)}
                  // the one to pick up first is a white card, set down slightly askew
                  style={i === 0 && styles.featured}>
                  <BookCard
                    reading={reading}
                    featured={i === 0}
                    onPress={() => router.push(`/reading/${reading.id}`)}
                    onLog={() => router.push(`/log/${reading.id}`)}
                  />
                </Animated.View>
              ))}
            </View>
          </>
        )}

        {readings.length > 0 && onDesk.length === 0 && (
          <Txt variant="body" color={colors.textDim} style={styles.allDone}>
            Everything on the desk is finished. Time to pick the next one.
          </Txt>
        )}

        {finished.length > 0 && (
          <>
            <SectionLabel trailing={`${finished.length}`} style={styles.section}>
              Back on the shelf
            </SectionLabel>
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
  section: { marginTop: 28, marginBottom: 12 },
  stack: { gap: 12 },
  featured: { transform: [{ rotate: '-1.2deg' }], marginBottom: 4 },
  allDone: { marginTop: 24 },
  empty: { alignItems: 'center', paddingTop: 8 },
  emptyGlow: { top: 20, alignSelf: 'center' },
  emptyBubble: { alignSelf: 'center', marginRight: 130, marginBottom: -6, zIndex: 1 },
  emptyText: { textAlign: 'center', marginTop: 18, maxWidth: 330 },
  emptyButton: { alignSelf: 'stretch', marginTop: 22 },
});
