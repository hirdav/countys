import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { KIND_LABEL } from '@/components/BookCard';
import { ConfirmSheet } from '@/components/ConfirmSheet';
import { DiaryCover } from '@/components/DiaryCover';
import { DiaryEntry } from '@/components/DiaryEntry';
import { InkButton, RoundButton } from '@/components/InkButton';
import { LedgerCard } from '@/components/LedgerCard';
import { MissingReading } from '@/components/MissingReading';
import { Page } from '@/components/Page';
import { PageBlock } from '@/components/PageBlock';
import { SectionLabel } from '@/components/SectionLabel';
import { Stamp } from '@/components/Stamp';
import { Txt } from '@/components/Txt';
import { dayKey, dayOfMonth, MONTHS, monthOf, stampDate } from '@/domain/dates';
import { paceFor, progressOf, sessionsFor, totalPagesRead, type Pace } from '@/domain/stats';
import type { Reading } from '@/domain/types';
import { useLibrary, useReading } from '@/store/library';
import { colors, covers, LINE, ribbons } from '@/theme';

const SHADOW = 5;
const HANG = 20;
const CORNER = 10;

const shortMonth = (day: string) => MONTHS[monthOf(day).month].slice(0, 3);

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
  const reading = useReading(id);
  const allSessions = useLibrary((state) => state.sessions);
  const removeSession = useLibrary((state) => state.removeSession);
  const setFinished = useLibrary((state) => state.setFinished);
  const [removing, setRemoving] = useState<string | null>(null);

  const sessions = useMemo(() => sessionsFor(allSessions, id), [allSessions, id]);

  if (!reading) return <MissingReading />;

  const cover = covers[reading.cover];
  const progress = progressOf(reading);
  const finished = reading.finishedAt != null;
  const pace = paceFor(reading, sessions);
  const sittings = new Set(sessions.map((s) => s.day)).size;
  const started = dayKey(new Date(reading.createdAt));

  return (
    <View style={styles.screen}>
      <StatusBar style={cover.lightStatusBar ? 'light' : 'dark'} />
      <DiaryCover
        cover={reading.cover}
        eyebrow={KIND_LABEL[reading.kind]}
        title={reading.title}
        titleStyle="print"
        subtitle={reading.author}
        left={
          <RoundButton
            icon="back"
            accessibilityLabel="Back to the shelf"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            testID="back"
          />
        }
        right={
          <RoundButton
            icon="pencil"
            accessibilityLabel="Edit this reading"
            onPress={() => router.push(`/edit/${reading.id}`)}
            testID="edit-reading"
          />
        }
      />
      <Page bottomSpace={48} toScreenEdge>
        {/* the bookmark: where the reader is, drawn on the page block */}
        <View style={styles.progressWrap}>
          <View style={styles.progressShadow} />
          <View style={styles.progressCard}>
            <View style={styles.figures}>
              <View>
                <Txt variant="label" color={colors.inkSoft}>
                  Bookmark at
                </Txt>
                <View style={styles.pageRow}>
                  <Txt variant="display" style={styles.page}>
                    p. {reading.currentPage}
                  </Txt>
                  {reading.totalPages != null && (
                    <Txt variant="type" color={colors.inkSoft}>
                      of {reading.totalPages}
                    </Txt>
                  )}
                </View>
              </View>
              {finished ? (
                <Stamp
                  lines={['Finished', stampDate(dayKey(new Date(reading.finishedAt!)))]}
                  rotate={-6}
                />
              ) : (
                progress.percent != null && (
                  <View style={styles.percent}>
                    <Txt variant="display" style={styles.percentFigure}>
                      {progress.percent}%
                    </Txt>
                    <Txt variant="label" color={colors.inkSoft}>
                      {progress.pagesLeft} to go
                    </Txt>
                  </View>
                )
              )}
            </View>
            <View style={styles.rule} />
            <PageBlock
              fraction={progress.fraction}
              ribbonColor={ribbons[reading.ribbon].base}
              height={36}
              hang={HANG - 2}
              ribbonWidth={18}
              bottomRadius={CORNER - LINE}
            />
          </View>
        </View>

        <Txt variant="hand" color={colors.inkSoft} style={styles.pace}>
          {paceNote(reading, pace)}
        </Txt>

        <InkButton
          label={finished ? 'Add a note' : "Write today's entry"}
          icon="pencil"
          size="lg"
          onPress={() => router.push(`/log/${reading.id}`)}
          testID="write-entry"
        />

        {reading.totalPages == null && (
          <InkButton
            label={finished ? 'Pick it back up' : 'Mark as finished'}
            icon={finished ? undefined : 'check'}
            color={colors.paper}
            onPress={() => setFinished(reading.id, !finished)}
            style={styles.finish}
          />
        )}

        <LedgerCard
          style={styles.ledger}
          columns={[
            { label: 'In the diary', value: `${totalPagesRead(sessions)}`, unit: 'pp' },
            { label: 'Sittings', value: `${sittings}` },
            { label: 'Started', value: `${dayOfMonth(started)} ${shortMonth(started)}` },
          ]}
        />

        <SectionLabel trailing={sessions.length > 0 ? `${sessions.length}` : undefined}>
          Its pages in the diary
        </SectionLabel>

        {sessions.length === 0 ? (
          <Txt variant="hand" color={colors.inkSoft}>
            Nothing written yet. When you stop reading, come and write the page number down.
          </Txt>
        ) : (
          <View>
            {sessions.map((session) => (
              <DiaryEntry
                key={session.id}
                session={session}
                margin={{ top: `${dayOfMonth(session.day)}`, bottom: shortMonth(session.day) }}
                onRemove={() => setRemoving(session.id)}
              />
            ))}
          </View>
        )}
      </Page>

      <ConfirmSheet
        visible={removing != null}
        title="Tear out this entry?"
        message="It will be gone from the diary. If it is the latest entry, the bookmark goes back to where it was before."
        confirmLabel="Tear it out"
        onCancel={() => setRemoving(null)}
        onConfirm={() => {
          if (removing) removeSession(removing);
          setRemoving(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  progressWrap: { paddingRight: SHADOW, paddingBottom: HANG },
  progressShadow: {
    position: 'absolute',
    left: SHADOW,
    top: SHADOW,
    right: 0,
    bottom: HANG - SHADOW,
    backgroundColor: colors.ink,
    borderRadius: CORNER,
  },
  progressCard: {
    borderWidth: LINE,
    borderColor: colors.ink,
    borderRadius: CORNER,
    backgroundColor: '#FBF6E9',
  },
  figures: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 10,
    gap: 12,
  },
  pageRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 2 },
  page: { fontSize: 40, lineHeight: 46 },
  percent: { alignItems: 'flex-end' },
  percentFigure: { fontSize: 30, lineHeight: 36 },
  rule: { height: LINE, backgroundColor: colors.ink },
  pace: { marginTop: 4, marginBottom: 16 },
  finish: { marginTop: 10 },
  ledger: { marginTop: 22 },
});
