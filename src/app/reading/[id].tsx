import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Glow, Screen } from '@/components/Backdrop';
import { KIND_LABEL } from '@/components/BookCard';
import { BookThumb } from '@/components/BookThumb';
import { IconButton, PillButton } from '@/components/Button';
import { Card } from '@/components/Card';
import { ConfirmSheet } from '@/components/ConfirmSheet';
import { EntryCard } from '@/components/EntryCard';
import { Columns } from '@/components/Grid';
import { Mascot } from '@/components/Mascot';
import { MissingReading } from '@/components/MissingReading';
import { Page, type ViewRef } from '@/components/Page';
import { Pager } from '@/components/Pager';
import { Pill } from '@/components/Pill';
import { ProgressTrack } from '@/components/ProgressTrack';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionLabel } from '@/components/SectionLabel';
import { SpeechBubble } from '@/components/SpeechBubble';
import { StatTiles } from '@/components/StatTiles';
import { Txt } from '@/components/Txt';
import { dayKey, dayOfMonth, MONTHS, monthOf, stampDate } from '@/domain/dates';
import { ENTRIES_PER_PAGE, pageCount, pageOf } from '@/domain/paging';
import { paceFor, progressOf, sessionsFor, totalPagesRead, type Pace } from '@/domain/stats';
import type { Reading } from '@/domain/types';
import { useLayout } from '@/lib/useLayout';
import { usePager } from '@/lib/usePager';
import { useLibrary, useReading } from '@/store/library';
import { colors, fonts } from '@/theme';

const shortMonth = (day: string) => MONTHS[monthOf(day).month].slice(0, 3);
const shortDate = (day: string) => `${dayOfMonth(day)} ${shortMonth(day)}`;

function paceNote(reading: Reading, pace: Pace | null): string {
  if (reading.finishedAt != null) return 'Read to the last page. Back on the shelf it goes.';
  if (!pace) return 'No entries yet. The first page is the hardest one.';
  const rate = `About ${pace.pagesPerSitting} pages a sitting`;
  if (pace.sittingsLeft == null) return `${rate}.`;
  return `${rate}. ${pace.sittingsLeft} more ${pace.sittingsLeft === 1 ? 'sitting' : 'sittings'} to the end.`;
}

export default function ReadingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { wide } = useLayout();
  const reading = useReading(id);
  const allSessions = useLibrary((state) => state.sessions);
  const removeSession = useLibrary((state) => state.removeSession);
  const setFinished = useLibrary((state) => state.setFinished);
  const [removing, setRemoving] = useState<string | null>(null);

  const sessions = useMemo(() => sessionsFor(allSessions, id), [allSessions, id]);
  const pager = usePager(pageCount(sessions.length, ENTRIES_PER_PAGE), sessions.length);
  const shown = pageOf(sessions, pager.page, ENTRIES_PER_PAGE);
  const firstShown = (pager.page - 1) * ENTRIES_PER_PAGE + 1;
  const listTop = useRef<ViewRef>(null);

  if (!reading) return <MissingReading />;

  const progress = progressOf(reading);
  const finished = reading.finishedAt != null;
  const pace = paceFor(reading, sessions);
  const sittings = new Set(sessions.map((s) => s.day)).size;
  const started = dayKey(new Date(reading.createdAt));

  const bookmark = (
    <>
      {/* the bookmark: where the reader is */}
      <Card tone="white" round={30} style={styles.bookmark}>
        <View style={styles.bookmarkTop}>
          <BookThumb cover={reading.cover} ribbon={reading.ribbon} height={92} />
          <View style={styles.figures}>
            <Txt variant="label" color={colors.onWhiteDim}>
              Bookmark at
            </Txt>
            <View style={styles.pageRow}>
              <Txt style={styles.page}>p. {reading.currentPage}</Txt>
              {reading.totalPages != null && (
                <Txt variant="bodyStrong" color={colors.onWhiteDim}>
                  of {reading.totalPages}
                </Txt>
              )}
            </View>
            {finished ? (
              <Pill
                label={`Finished · ${stampDate(dayKey(new Date(reading.finishedAt!)))}`}
                tone="orange"
              />
            ) : (
              progress.percent != null && (
                <View style={styles.percentRow}>
                  <Pill label={`${progress.percent}%`} tone="orange" />
                  <Txt variant="label" color={colors.onWhiteDim}>
                    {progress.pagesLeft} to go
                  </Txt>
                </View>
              )
            )}
          </View>
        </View>
        {progress.fraction != null && <ProgressTrack fraction={progress.fraction} height={12} onWhite />}
      </Card>

      <View style={styles.pace}>
        <Mascot pose={finished ? 'cheer' : sessions.length === 0 ? 'hello' : 'reading'} height={78} />
        <SpeechBubble tilt={-3} style={styles.paceBubble}>
          {paceNote(reading, pace)}
        </SpeechBubble>
      </View>

      <PillButton
        label={finished ? 'Add a note' : "Write today's entry"}
        icon="pencil"
        size="lg"
        onPress={() => router.push(`/log/${reading.id}`)}
        testID="write-entry"
      />
      {reading.totalPages == null && (
        <PillButton
          label={finished ? 'Pick it back up' : 'Mark as finished'}
          icon={finished ? undefined : 'check'}
          tone="ghost"
          onPress={() => setFinished(reading.id, !finished)}
          style={styles.finish}
        />
      )}
    </>
  );

  const history = (
    <>
      <StatTiles
        style={styles.tiles}
        columns={[
          { label: 'In the diary', value: `${totalPagesRead(sessions)}`, unit: 'pp' },
          { label: 'Sittings', value: `${sittings}` },
          { label: 'Started', value: shortDate(started) },
        ]}
      />

      <View ref={listTop} collapsable={false} style={styles.section}>
        <SectionLabel trailing={sessions.length > 0 ? `${sessions.length}` : undefined} style={styles.sectionLabel}>
          Its pages in the diary
        </SectionLabel>
        {sessions.length === 0 ? (
          <Txt variant="body" color={colors.textDim}>
            Nothing written yet. When you stop reading, come and write the page number down.
          </Txt>
        ) : (
          <View style={styles.entries}>
            {shown.map((session) => (
              <EntryCard
                key={session.id}
                session={session}
                date={shortDate(session.day)}
                onRemove={() => setRemoving(session.id)}
              />
            ))}
          </View>
        )}
      </View>
      <Pager
        pager={pager}
        anchor={listTop}
        label="this reading's entries"
        caption={`Entries ${firstShown}–${firstShown + shown.length - 1} of ${sessions.length}`}
      />
    </>
  );

  return (
    <Screen>
      <Glow size={540} strength={0.3} style={styles.glow} />
      <ScreenHeader
        eyebrow={KIND_LABEL[reading.kind]}
        title={reading.title}
        subtitle={reading.author}
        left={
          <IconButton
            icon="back"
            accessibilityLabel="Back to the shelf"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            testID="back"
          />
        }
        right={
          <IconButton
            icon="pencil"
            accessibilityLabel="Edit this reading"
            onPress={() => router.push(`/edit/${reading.id}`)}
            testID="edit-reading"
          />
        }
      />
      <Page bottomSpace={48}>
        {wide ? (
          // where the bookmark is on the left, everything written about it on the right
          <Columns asideFirst asideWidth={400} main={<View style={styles.mainColumn}>{history}</View>} aside={bookmark} />
        ) : (
          <>
            {bookmark}
            {history}
          </>
        )}
      </Page>

      <ConfirmSheet
        visible={removing != null}
        title="Remove this entry?"
        message="It will be gone from the diary. If it is the latest entry, the bookmark goes back to where it was before."
        confirmLabel="Remove it"
        onCancel={() => setRemoving(null)}
        onConfirm={() => {
          if (removing) removeSession(removing);
          setRemoving(null);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  glow: { top: -250, alignSelf: 'center' },
  bookmark: { padding: 18, gap: 18 },
  bookmarkTop: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  figures: { flex: 1, gap: 4 },
  pageRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' },
  page: {
    fontFamily: fonts.displayBold,
    fontSize: 42,
    lineHeight: 46,
    letterSpacing: -1.6,
    color: colors.onWhite,
  },
  percentRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pace: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, marginBottom: 16 },
  paceBubble: { flexShrink: 1, alignSelf: 'center', maxWidth: 260 },
  finish: { marginTop: 10 },
  tiles: { marginTop: 18 },
  // the tiles start level with the bookmark card beside them
  mainColumn: { marginTop: -18 },
  section: { marginTop: 28 },
  sectionLabel: { marginBottom: 12 },
  entries: { gap: 10 },
});
