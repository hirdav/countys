import { Pressable, StyleSheet, View } from 'react-native';

import { progressOf } from '@/domain/stats';
import type { Reading, ReadingKind } from '@/domain/types';
import { isHovered } from '@/lib/pressable';
import { colors } from '@/theme';

import { BookThumb } from './BookThumb';
import { IconButton } from './Button';
import { Card } from './Card';
import { Pill } from './Pill';
import { ProgressTrack } from './ProgressTrack';
import { Txt } from './Txt';

export const KIND_LABEL: Record<ReadingKind, string> = {
  book: 'Book',
  article: 'Article',
  other: 'Reading',
};

/** `p. 124 of 502`, or just the page when the length is unknown. */
export function pageLine(reading: Pick<Reading, 'currentPage' | 'totalPages'>): string {
  if (reading.totalPages == null) {
    return reading.currentPage > 0 ? `p. ${reading.currentPage}` : 'not started';
  }
  return `p. ${reading.currentPage} of ${reading.totalPages}`;
}

/** The page line with the percentage, for screen readers: `p. 124 of 502 · 24%`. */
export function progressLine(reading: Pick<Reading, 'currentPage' | 'totalPages'>): string {
  const { percent } = progressOf(reading);
  return percent == null ? pageLine(reading) : `${pageLine(reading)} · ${percent}%`;
}

export interface BookCardProps {
  reading: Pick<
    Reading,
    'title' | 'author' | 'kind' | 'currentPage' | 'totalPages' | 'cover' | 'ribbon' | 'finishedAt'
  >;
  onPress?: () => void;
  /** Shows the pen button that opens "write an entry". */
  onLog?: () => void;
  /** The white card: the one reading to pick up first. */
  featured?: boolean;
}

/** A reading on the shelf: its little book, its title, and how far the bookmark has got. */
export function BookCard({ reading, onPress, onLog, featured = false }: BookCardProps) {
  const finished = reading.finishedAt != null;
  const { fraction, percent } = progressOf(reading);
  const showPen = !finished && onLog != null;
  const ink = featured ? colors.onWhite : colors.text;
  const dim = featured ? colors.onWhiteDim : colors.textDim;

  return (
    // everything grows, so that in a grid the cards of a row end level with each other
    <View style={styles.grow}>
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={`${reading.title}, ${progressLine(reading)}`}
        style={(state) => [
          styles.grow,
          onPress != null && isHovered(state) && styles.hovered,
          state.pressed && styles.pressed,
        ]}>
        <Card tone={featured ? 'white' : 'dark'} style={styles.card}>
          <View style={styles.top}>
            <BookThumb cover={reading.cover} ribbon={reading.ribbon} />
            <View style={[styles.titles, showPen && styles.titlesBesidePen]}>
              <Txt variant="label" color={dim}>
                {KIND_LABEL[reading.kind]}
              </Txt>
              <Txt variant="heading" color={ink} numberOfLines={2}>
                {reading.title || 'Untitled'}
              </Txt>
              {reading.author !== '' && (
                <Txt variant="small" color={dim} numberOfLines={1}>
                  {reading.author}
                </Txt>
              )}
            </View>
          </View>
          {fraction != null && <ProgressTrack fraction={fraction} onWhite={featured} />}
          <View style={styles.bottom}>
            <Txt variant="bodyStrong" color={ink} style={styles.page}>
              {pageLine(reading)}
            </Txt>
            {finished ? (
              <Pill label="Finished" tone="orange" />
            ) : (
              percent != null && <Pill label={`${percent}%`} tone={featured ? 'onWhite' : 'dark'} />
            )}
          </View>
        </Card>
      </Pressable>
      {/* A sibling of the card, not a child: two nested buttons confuse screen readers and the web. */}
      {showPen && (
        <View style={styles.penSlot}>
          <IconButton
            icon="pencil"
            tone="orange"
            size={46}
            onPress={onLog}
            accessibilityLabel={`Write an entry for ${reading.title}`}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flexGrow: 1 },
  card: { flexGrow: 1, justifyContent: 'space-between', padding: 16, gap: 14 },
  hovered: { transform: [{ translateY: -2 }] },
  pressed: { opacity: 0.86 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  titles: { flex: 1, gap: 1 },
  titlesBesidePen: { paddingRight: 56 },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  page: { fontSize: 14.5, lineHeight: 19 },
  penSlot: { position: 'absolute', top: 16, right: 16, height: 65, justifyContent: 'center' },
});
