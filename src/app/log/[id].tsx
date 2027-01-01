import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, StyleSheet, View } from 'react-native';

import { Glow, Screen } from '@/components/Backdrop';
import { KIND_LABEL } from '@/components/BookCard';
import { IconButton, PillButton } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Columns } from '@/components/Grid';
import { Mascot } from '@/components/Mascot';
import { MissingReading } from '@/components/MissingReading';
import { NotePad } from '@/components/NotePad';
import { Page } from '@/components/Page';
import { PageCounter } from '@/components/PageCounter';
import { Pill } from '@/components/Pill';
import { ProgressTrack } from '@/components/ProgressTrack';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionLabel } from '@/components/SectionLabel';
import { SpeechBubble } from '@/components/SpeechBubble';
import { SuccessOverlay, type SuccessOverlayProps } from '@/components/SuccessOverlay';
import { Txt } from '@/components/Txt';
import { stampDate, weekdayName } from '@/domain/dates';
import { MAX_PAGE } from '@/domain/library';
import { progressOf } from '@/domain/stats';
import { haptics } from '@/lib/haptics';
import { useEscapeKey } from '@/lib/pressable';
import { useLayout } from '@/lib/useLayout';
import { useLibrary, useReading } from '@/store/library';
import { useToday } from '@/store/useToday';
import { colors } from '@/theme';

const QUICK_ADDS = [1, 5, 10, 25];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

type Celebration = Omit<SuccessOverlayProps, 'onDone'>;

export default function LogScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { wide } = useLayout();
  const reading = useReading(id);
  const logSession = useLibrary((state) => state.logSession);
  const today = useToday();
  const size = wide ? 'split' : 'form';

  // The page the bookmark was on when this sheet opened; entries are measured from here.
  const [from] = useState(reading?.currentPage ?? 0);
  const [page, setPage] = useState(from);
  const [note, setNote] = useState('');
  const [celebration, setCelebration] = useState<Celebration | null>(null);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  useEscapeKey(close);

  if (!reading) return <MissingReading />;

  const max = reading.totalPages ?? MAX_PAGE;
  const delta = page - from;
  const atTheEnd = reading.totalPages != null && page >= reading.totalPages;
  const nothingToWrite = delta === 0 && note.trim() === '';

  const move = (to: number) => {
    const next = Math.min(Math.max(to, 0), max);
    if (next !== page) haptics.tick();
    setPage(next);
  };

  let remark: string;
  if (delta === 0) remark = 'Tap + for every page, or hold it down to run through them.';
  else if (delta < 0) remark = `Bookmark moved back ${plural(-delta, 'page')}.`;
  else if (atTheEnd) remark = `+${plural(delta, 'page')}. The last page!`;
  else if (reading.totalPages != null)
    remark = `+${plural(delta, 'page')} today · ${reading.totalPages - page} to go`;
  else remark = `+${plural(delta, 'page')} today`;

  const save = () => {
    const entry = logSession({ readingId: reading.id, toPage: page, note });
    if (!entry) return;
    const detail = stampDate(entry.day);
    if (atTheEnd && delta > 0) {
      setCelebration({ title: 'Finished!', figure: plural(page, 'page'), detail, pose: 'cheer' });
    } else if (delta > 0) {
      setCelebration({ title: 'Nice reading!', figure: `+${plural(delta, 'page')}`, detail, pose: 'cheer' });
    } else if (delta < 0) {
      setCelebration({ title: 'Corrected.', figure: `now on p. ${page}`, detail, pose: 'hello' });
    } else {
      setCelebration({ title: 'Noted.', figure: `p. ${page}`, detail, pose: 'write' });
    }
  };

  const counter = (
    <>
      <View style={styles.heading}>
        <Pill label={`${weekdayName(today)} · ${stampDate(today)}`} tone="outline" style={styles.date} />
        <Txt variant="title">I stopped at page</Txt>
      </View>

      <PageCounter value={page} max={max} onChange={setPage} />

      <Txt variant="bodyStrong" color={delta === 0 ? colors.textDim : colors.text} style={styles.remark}>
        {remark}
      </Txt>

      <View style={styles.chips}>
        {QUICK_ADDS.map((amount) => (
          <Chip
            key={amount}
            label={`+${amount}`}
            onPress={() => move(page + amount)}
            disabled={page >= max}
            testID={`add-${amount}`}
          />
        ))}
        {reading.totalPages != null && (
          <Chip label="the end" onPress={() => move(max)} disabled={page >= max} />
        )}
        {delta !== 0 && <Chip label="undo" onPress={() => move(from)} />}
      </View>

      {reading.totalPages != null && (
        <Card round={22} style={styles.pages}>
          <ProgressTrack
            fraction={progressOf({ currentPage: page, totalPages: reading.totalPages }).fraction ?? 0}
            height={12}
          />
          <View style={styles.pagesFoot}>
            <Txt variant="label" color={colors.textDim}>
              cover
            </Txt>
            <Txt variant="label" color={colors.textDim}>
              p. {reading.totalPages}
            </Txt>
          </View>
        </Card>
      )}
    </>
  );

  const writing = (
    <>
      <SectionLabel style={[styles.section, wide && styles.sectionTop]}>A line for the diary</SectionLabel>
      <NotePad
        value={note}
        onChangeText={setNote}
        placeholder="A thought, a line you underlined, where you were…"
        minHeight={wide ? 200 : 128}
        testID="note-input"
      />

      <PillButton
        label={nothingToWrite ? 'Nothing to write yet' : 'Save to the diary'}
        icon={nothingToWrite ? undefined : 'check'}
        size="lg"
        disabled={nothingToWrite || celebration != null}
        onPress={save}
        style={styles.save}
        testID="save-entry"
      />

      {wide && (
        <View style={styles.company}>
          <Mascot pose="write" height={92} />
          <SpeechBubble tilt={-3} style={styles.companyBubble}>
            Even one line is worth keeping.
          </SpeechBubble>
        </View>
      )}
    </>
  );

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <Screen>
        <Glow size={560} strength={0.34} style={styles.glow} />
        <ScreenHeader
          size={size}
          eyebrow={`${KIND_LABEL[reading.kind]} · today's entry`}
          title={reading.title}
          left={
            <IconButton icon="close" onPress={close} accessibilityLabel="Close without saving" testID="close-log" />
          }
        />
        <Page size={size} bottomSpace={40} toScreenEdge>
          {wide ? (
            // the counter on one side, the note and the save button on the other
            <Columns asideWidth={400} gap={36} main={counter} aside={writing} />
          ) : (
            <>
              {counter}
              {writing}
            </>
          )}
        </Page>
      </Screen>

      {celebration && <SuccessOverlay {...celebration} onDone={close} />}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  glow: { top: -140, alignSelf: 'center' },
  heading: { alignItems: 'center', gap: 10, marginTop: 6, marginBottom: 6 },
  date: { alignSelf: 'center' },
  remark: { textAlign: 'center', marginTop: 6, minHeight: 44 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 6 },
  pages: { marginTop: 22, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12, gap: 8 },
  pagesFoot: { flexDirection: 'row', justifyContent: 'space-between' },
  section: { marginTop: 28, marginBottom: 12 },
  sectionTop: { marginTop: 10 },
  save: { marginTop: 18 },
  company: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 26 },
  companyBubble: { flexShrink: 1, alignSelf: 'center' },
});
