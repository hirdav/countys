import { Pressable, StyleSheet, View } from 'react-native';

import { progressOf } from '@/domain/stats';
import type { Reading, ReadingKind } from '@/domain/types';
import { colors, covers, LINE, ribbons } from '@/theme';

import { RoundButton } from './InkButton';
import { PageBlock } from './PageBlock';
import { Stamp } from './Stamp';
import { Grain } from './Surface';
import { Txt } from './Txt';

export const KIND_LABEL: Record<ReadingKind, string> = {
  book: 'Book',
  article: 'Article',
  other: 'Reading',
};

const SHADOW = 5;
/** How far the ribbon hangs below the card. */
const HANG = 18;
const CORNER = 10;
/** Height of the page block along the bottom edge. */
const PAGES = 20;

/** `p. 124 of 502 · 24%`, or just the page when the length is unknown. */
export function progressLine(reading: Pick<Reading, 'currentPage' | 'totalPages'>): string {
  const { percent } = progressOf(reading);
  if (reading.totalPages == null) {
    return reading.currentPage > 0 ? `p. ${reading.currentPage}` : 'not started';
  }
  return `p. ${reading.currentPage} of ${reading.totalPages} · ${percent}%`;
}

export interface BookCardProps {
  reading: Pick<
    Reading,
    'title' | 'author' | 'kind' | 'currentPage' | 'totalPages' | 'cover' | 'ribbon' | 'finishedAt'
  >;
  onPress?: () => void;
  /** Shows the pen button that opens "write an entry". */
  onLog?: () => void;
}

/**
 * A reading as a book lying on the desk: cloth cover with the title printed
 * on it, the page block along the bottom edge, and the ribbon hanging out at
 * the page the reader has reached.
 */
export function BookCard({ reading, onPress, onLog }: BookCardProps) {
  const cover = covers[reading.cover];
  const finished = reading.finishedAt != null;
  const { fraction } = progressOf(reading);

  const showPen = !finished && onLog != null;

  return (
    <View style={styles.wrap}>
      <View style={styles.shadow} />
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={`${reading.title}, ${progressLine(reading)}`}
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
        <View style={[styles.cover, { backgroundColor: cover.base }]}>
          <Grain opacity={0.8} />
          <View style={[styles.spine, { backgroundColor: cover.spine }]} />
          <View style={[styles.titles, showPen && styles.titlesBesidePen]}>
            <Txt variant="label" color={cover.text} style={styles.kind}>
              {KIND_LABEL[reading.kind]}
            </Txt>
            <Txt variant="title" color={cover.text} numberOfLines={2}>
              {reading.title || 'Untitled'}
            </Txt>
            {reading.author !== '' && (
              <Txt variant="bodyItalic" color={cover.text} numberOfLines={1} style={styles.author}>
                {reading.author}
              </Txt>
            )}
            <Txt variant="type" color={cover.text} style={styles.progress}>
              {progressLine(reading)}
            </Txt>
          </View>
          {finished && (
            <View style={styles.finished}>
              <Stamp lines={['Finished']} color={cover.text} rotate={-8} />
            </View>
          )}
        </View>
        <View style={styles.rule} />
        <PageBlock
          fraction={fraction}
          ribbonColor={ribbons[reading.ribbon].base}
          height={PAGES}
          hang={HANG - 2}
          bottomRadius={CORNER - LINE}
        />
      </Pressable>
      {/* A sibling of the card, not a child: two nested buttons confuse screen readers and the web. */}
      {showPen && (
        <View style={styles.penSlot}>
          <RoundButton
            icon="pencil"
            onPress={onLog}
            accessibilityLabel={`Write an entry for ${reading.title}`}
            color={reading.cover === 'yellow' ? colors.paper : colors.yellow}
            size={44}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingRight: SHADOW, paddingBottom: HANG },
  shadow: {
    position: 'absolute',
    left: SHADOW,
    top: SHADOW,
    right: 0,
    bottom: HANG - SHADOW,
    backgroundColor: colors.ink,
    borderRadius: CORNER,
  },
  card: { borderWidth: LINE, borderColor: colors.ink, borderRadius: CORNER, backgroundColor: colors.paper },
  pressed: { transform: [{ translateX: 2 }, { translateY: 2 }] },
  cover: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 104,
    borderTopLeftRadius: CORNER - LINE,
    borderTopRightRadius: CORNER - LINE,
    overflow: 'hidden',
  },
  spine: { alignSelf: 'stretch', width: 14, borderRightWidth: LINE, borderColor: colors.ink },
  titles: { flex: 1, paddingVertical: 12, paddingLeft: 12, paddingRight: 8 },
  kind: { opacity: 0.78, marginBottom: 3 },
  author: { fontSize: 14.5, lineHeight: 19, opacity: 0.9, marginTop: 1 },
  progress: { marginTop: 8 },
  titlesBesidePen: { paddingRight: 66 },
  penSlot: {
    position: 'absolute',
    top: LINE,
    right: SHADOW + LINE + 10,
    bottom: HANG + PAGES + LINE * 2,
    justifyContent: 'center',
    pointerEvents: 'box-none',
  },
  finished: { marginRight: 12 },
  rule: { height: LINE, backgroundColor: colors.ink },
});
