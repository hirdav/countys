import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { KeyboardAvoidingView, StyleSheet, View } from 'react-native';

import { KIND_LABEL } from '@/components/BookCard';
import { Chip } from '@/components/Chip';
import { DiaryCover } from '@/components/DiaryCover';
import { InkButton, RoundButton } from '@/components/InkButton';
import { MissingReading } from '@/components/MissingReading';
import { NotePad } from '@/components/NotePad';
import { Page } from '@/components/Page';
import { PageBlock } from '@/components/PageBlock';
import { PageCounter } from '@/components/PageCounter';
import { SectionLabel } from '@/components/SectionLabel';
import { Sheet } from '@/components/Sheet';
import { Stamp } from '@/components/Stamp';
import { StampOverlay } from '@/components/StampOverlay';
import { Txt } from '@/components/Txt';
import { stampDate, weekdayName } from '@/domain/dates';
import { MAX_PAGE } from '@/domain/library';
import { progressOf } from '@/domain/stats';
import { haptics } from '@/lib/haptics';
import { useLibrary, useReading } from '@/store/library';
import { useToday } from '@/store/useToday';
import { colors, covers, LINE, ribbons } from '@/theme';

const QUICK_ADDS = [1, 5, 10, 25];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export default function LogScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const reading = useReading(id);
  const logSession = useLibrary((state) => state.logSession);
  const today = useToday();

  // The page the bookmark was on when this sheet opened; entries are measured from here.
  const [from] = useState(reading?.currentPage ?? 0);
  const [page, setPage] = useState(from);
  const [note, setNote] = useState('');
  const [stamp, setStamp] = useState<string[] | null>(null);

  if (!reading) return <MissingReading />;

  const cover = covers[reading.cover];
  const max = reading.totalPages ?? MAX_PAGE;
  const delta = page - from;
  const atTheEnd = reading.totalPages != null && page >= reading.totalPages;
  const nothingToWrite = delta === 0 && note.trim() === '';

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const move = (to: number) => {
    const next = Math.min(Math.max(to, 0), max);
    if (next !== page) haptics.tick();
    setPage(next);
  };

  let remark: string;
  if (delta === 0) remark = 'Tap + for every page, or hold it down to leaf through.';
  else if (delta < 0) remark = `Bookmark moved back ${plural(-delta, 'page')}.`;
  else if (atTheEnd) remark = `+${plural(delta, 'page')}. The last page!`;
  else if (reading.totalPages != null)
    remark = `+${plural(delta, 'page')} today · ${reading.totalPages - page} to go`;
  else remark = `+${plural(delta, 'page')} today`;

  const save = () => {
    const entry = logSession({ readingId: reading.id, toPage: page, note });
    if (!entry) return;
    const date = stampDate(entry.day);
    if (atTheEnd && delta > 0) setStamp(['Finished', `${plural(page, 'page')}`, date]);
    else if (delta > 0) setStamp(['Read', `+${plural(delta, 'page')}`, date]);
    else if (delta < 0) setStamp(['Corrected', `now on p. ${page}`, date]);
    else setStamp(['Noted', date]);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <StatusBar style={cover.lightStatusBar ? 'light' : 'dark'} />
      <DiaryCover
        cover={reading.cover}
        eyebrow={`${KIND_LABEL[reading.kind]} · today's entry`}
        title={reading.title}
        titleStyle="print"
        left={<RoundButton icon="close" onPress={close} accessibilityLabel="Close without saving" testID="close-log" />}
      />
      <Page bottomSpace={40} toScreenEdge>
        <View style={styles.heading}>
          <View style={styles.headingText}>
            <Txt variant="label" color={colors.inkSoft}>
              {weekdayName(today)}
            </Txt>
            <Txt variant="title">I stopped at page</Txt>
          </View>
          <Stamp lines={[stampDate(today)]} rotate={4} />
        </View>

        <PageCounter value={page} max={max} onChange={setPage} />

        <Txt variant="hand" color={delta === 0 ? colors.inkSoft : colors.ink} style={styles.remark}>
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
          <Sheet offset={3} round={6} style={styles.pages} contentStyle={styles.pagesInner}>
            <PageBlock
              fraction={progressOf({ currentPage: page, totalPages: reading.totalPages }).fraction}
              ribbonColor={ribbons[reading.ribbon].base}
              height={30}
              hang={0}
              ribbonWidth={16}
            />
            <View style={styles.pagesFoot}>
              <Txt variant="label" color={colors.inkSoft}>
                cover
              </Txt>
              <Txt variant="label" color={colors.inkSoft}>
                p. {reading.totalPages}
              </Txt>
            </View>
          </Sheet>
        )}

        <SectionLabel>A line for the diary</SectionLabel>
        <NotePad
          value={note}
          onChangeText={setNote}
          placeholder="A thought, a line you underlined, where you were…"
          testID="note-input"
        />

        <InkButton
          label={nothingToWrite ? 'Nothing to write yet' : 'Stamp it into the diary'}
          icon={nothingToWrite ? undefined : 'check'}
          size="lg"
          disabled={nothingToWrite || stamp != null}
          onPress={save}
          style={styles.save}
          testID="save-entry"
        />
      </Page>

      {stamp && <StampOverlay lines={stamp} onDone={close} />}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  headingText: { gap: 2 },
  remark: { textAlign: 'center', marginTop: 10, minHeight: 28 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 14 },
  pages: { marginTop: 22 },
  pagesInner: { backgroundColor: colors.paper },
  pagesFoot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingTop: 5,
    paddingBottom: 3,
    borderTopWidth: LINE,
    borderColor: colors.ink,
    backgroundColor: colors.paperDeep,
  },
  save: { marginTop: 22 },
});
