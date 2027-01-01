import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { CoverKey, NewReadingInput, ReadingKind, RibbonKey } from '@/domain/types';
import { useLayout } from '@/lib/useLayout';
import { colors, coverKeys, covers, ribbonFor, ribbonKeys, ribbons } from '@/theme';

import { BookCard, KIND_LABEL } from './BookCard';
import { PillButton } from './Button';
import { Chip } from './Chip';
import { Field } from './Field';
import { Columns } from './Grid';
import { Mascot } from './Mascot';
import { SectionLabel } from './SectionLabel';
import { SpeechBubble } from './SpeechBubble';
import { Swatches } from './Swatches';
import { Txt } from './Txt';

const KINDS: ReadingKind[] = ['book', 'article', 'other'];
/** On the cover an "other" reading is labelled "Reading"; in the chooser "Other" is clearer. */
const KIND_CHOICE: Record<ReadingKind, string> = { ...KIND_LABEL, other: 'Other' };

const COVER_OPTIONS = coverKeys.map((key) => ({
  key,
  label: covers[key].label,
  color: covers[key].base,
}));

const RIBBON_OPTIONS = ribbonKeys.map((key) => ({
  key,
  label: ribbons[key].label,
  color: ribbons[key].base,
}));

const digits = (raw: string) => raw.replace(/[^0-9]/g, '').slice(0, 5);
const toNumber = (raw: string) => (raw === '' ? null : parseInt(raw, 10));

export interface ReadingFormValues extends NewReadingInput {
  startPage: number;
}

export interface ReadingFormProps {
  initial: ReadingFormValues;
  /** Editing hides "already on page": the bookmark is moved by writing entries, not here. */
  mode: 'new' | 'edit';
  /** Shown on the preview while editing, so it matches the real book. */
  currentPage?: number;
  submitLabel: string;
  onSubmit: (values: ReadingFormValues) => void;
}

/**
 * The form for a reading, with its card drawn above it (beside it, on a wide
 * window): whatever is typed shows up on the card straight away, as it will
 * look on the shelf.
 */
export function ReadingForm({ initial, mode, currentPage, submitLabel, onSubmit }: ReadingFormProps) {
  const [title, setTitle] = useState(initial.title);
  const [author, setAuthor] = useState(initial.author ?? '');
  const [kind, setKind] = useState<ReadingKind>(initial.kind);
  const [total, setTotal] = useState(initial.totalPages != null ? `${initial.totalPages}` : '');
  const [start, setStart] = useState(initial.startPage > 0 ? `${initial.startPage}` : '');
  const [cover, setCover] = useState<CoverKey>(initial.cover);
  const [ribbon, setRibbon] = useState<RibbonKey>(initial.ribbon);
  const [ribbonChosen, setRibbonChosen] = useState(mode === 'edit');
  const [tried, setTried] = useState(false);
  const { wide } = useLayout();

  const totalPages = toNumber(total);
  const startPage = Math.min(toNumber(start) ?? 0, totalPages ?? Number.MAX_SAFE_INTEGER);
  const titleMissing = title.trim() === '';

  const pickCover = (key: CoverKey) => {
    setCover(key);
    // keep a contrasting ribbon until the reader picks one themselves
    if (!ribbonChosen) setRibbon(ribbonFor[key]);
  };

  const submit = () => {
    setTried(true);
    if (titleMissing) return;
    onSubmit({ title, author, kind, totalPages: totalPages === 0 ? null : totalPages, startPage, cover, ribbon });
  };

  const preview = (
    <BookCard
      reading={{
        title: title.trim() || 'The title goes here',
        author: author.trim(),
        kind,
        currentPage: mode === 'edit' ? Math.min(currentPage ?? 0, totalPages ?? Infinity) : startPage,
        totalPages: totalPages === 0 ? null : totalPages,
        cover,
        ribbon,
        finishedAt: null,
      }}
    />
  );

  const fields = (
    <>
      <Field
        label="Title"
        value={title}
        onChangeText={setTitle}
        placeholder="What are you reading?"
        autoFocus={mode === 'new'}
        autoCapitalize="words"
        returnKeyType="next"
        maxLength={120}
        error={tried && titleMissing ? 'It needs a title before it can go on the shelf.' : undefined}
        testID="field-title"
      />

      <Field
        label="Author (if it has one)"
        value={author}
        onChangeText={setAuthor}
        placeholder="Who wrote it?"
        autoCapitalize="words"
        maxLength={80}
        testID="field-author"
      />

      <View>
        <Txt variant="label" color={colors.textDim} style={styles.kindLabel}>
          What is it?
        </Txt>
        <View style={styles.kinds}>
          {KINDS.map((option) => (
            <Chip
              key={option}
              label={KIND_CHOICE[option]}
              selected={kind === option}
              onPress={() => setKind(option)}
              testID={`kind-${option}`}
            />
          ))}
        </View>
      </View>

      <View style={styles.pair}>
        <View style={styles.half}>
          <Field
            label="Pages in total"
            value={total}
            onChangeText={(raw) => setTotal(digits(raw))}
            placeholder="—"
            keyboardType="number-pad"
            inputMode="numeric"
            maxLength={5}
            testID="field-total"
          />
        </View>
        {mode === 'new' && (
          <View style={styles.half}>
            <Field
              label="Already on page"
              value={start}
              onChangeText={(raw) => setStart(digits(raw))}
              placeholder="0"
              keyboardType="number-pad"
              inputMode="numeric"
              maxLength={5}
              testID="field-start"
            />
          </View>
        )}
      </View>
      <Txt variant="small" color={colors.textFaint} style={styles.pagesHint}>
        Leave the total empty if it has no page numbers. You can still count what you read.
      </Txt>

      <Swatches label="Cover" options={COVER_OPTIONS} value={cover} onChange={pickCover} />
      <Swatches
        label="Ribbon"
        options={RIBBON_OPTIONS}
        value={ribbon}
        onChange={(key) => {
          setRibbon(key);
          setRibbonChosen(true);
        }}
      />

      <PillButton label={submitLabel} icon="check" size="lg" onPress={submit} style={styles.submit} testID="submit-reading" />
    </>
  );

  if (wide) {
    return (
      <Columns
        asideWidth={400}
        gap={36}
        main={<View style={styles.form}>{fields}</View>}
        aside={
          <View>
            <SectionLabel style={styles.previewLabel}>On the shelf it will look like this</SectionLabel>
            {preview}
            <View style={styles.tip}>
              <Mascot pose="reading" height={84} />
              <SpeechBubble tilt={-3} style={styles.tipBubble}>
                {mode === 'new'
                  ? 'Pick a colour you will spot from across the room.'
                  : 'The bookmark moves when you write an entry.'}
              </SpeechBubble>
            </View>
          </View>
        }
      />
    );
  }

  return (
    <View style={styles.form}>
      {preview}
      {fields}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 20 },
  kindLabel: { marginLeft: 6 },
  kinds: { flexDirection: 'row', gap: 8, marginTop: 8 },
  pair: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  pagesHint: { marginTop: -10, marginLeft: 6 },
  submit: { marginTop: 6 },
  previewLabel: { marginTop: 6, marginBottom: 12 },
  tip: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18 },
  tipBubble: { flexShrink: 1, alignSelf: 'center' },
});
