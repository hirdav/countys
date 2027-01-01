import { Pressable, StyleSheet, View } from 'react-native';

import { pagesIn } from '@/domain/stats';
import type { Session } from '@/domain/types';
import { colors, LINE } from '@/theme';

import { RoundButton } from './InkButton';
import { Txt } from './Txt';

export const MARGIN_WIDTH = 50;

/** `p. 190 → 214`, plus a short tag for what kind of entry it was. */
function describe(session: Session): { pages: string; tag: string } {
  const gained = pagesIn(session);
  if (gained > 0) return { pages: `p. ${session.fromPage} → ${session.toPage}`, tag: `+${gained}` };
  if (session.toPage < session.fromPage) {
    return { pages: `p. ${session.fromPage} → ${session.toPage}`, tag: 'corrected' };
  }
  return { pages: `p. ${session.toPage}`, tag: 'note' };
}

export interface DiaryEntryProps {
  session: Session;
  /** Written in the margin, e.g. the day and month. `null` leaves the margin empty. */
  margin: { top: string; bottom: string } | null;
  /** Name of the reading, when the list mixes several. */
  title?: string;
  /** Cover colour of that reading, shown as a small tab. */
  swatch?: string;
  onPress?: () => void;
  onRemove?: () => void;
}

/**
 * One line of the diary on ruled paper: the date out in the margin, left of
 * the red rule, and what was read and written to the right of it.
 */
export function DiaryEntry({ session, margin, title, swatch, onPress, onRemove }: DiaryEntryProps) {
  const { pages, tag } = describe(session);

  return (
    <View style={styles.row}>
      <View style={styles.margin}>
        {margin && (
          <>
            <Txt variant="title" style={styles.marginTop}>
              {margin.top}
            </Txt>
            <Txt variant="label" color={colors.inkSoft}>
              {margin.bottom}
            </Txt>
          </>
        )}
      </View>
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole={onPress ? 'button' : undefined}
        style={({ pressed }) => [styles.body, pressed && styles.pressed]}>
        {title != null && (
          <View style={styles.titleRow}>
            {swatch != null && <View style={[styles.swatch, { backgroundColor: swatch }]} />}
            <Txt variant="heading" numberOfLines={1} style={styles.title}>
              {title}
            </Txt>
          </View>
        )}
        <View style={styles.pagesRow}>
          <Txt variant="type">{pages}</Txt>
          <View style={styles.tag}>
            <Txt variant="type" style={styles.tagText}>
              {tag}
            </Txt>
          </View>
        </View>
        {session.note !== '' && (
          <Txt variant="hand" style={styles.note}>
            {session.note}
          </Txt>
        )}
      </Pressable>
      {onRemove && (
        <RoundButton
          icon="trash"
          size={32}
          onPress={onRemove}
          accessibilityLabel="Remove this entry"
          style={styles.remove}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  margin: { width: MARGIN_WIDTH, paddingTop: 12, paddingRight: 8, alignItems: 'flex-end' },
  marginTop: { lineHeight: 24 },
  body: {
    flex: 1,
    borderLeftWidth: 1.5,
    borderColor: 'rgba(232,71,44,0.6)',
    paddingLeft: 14,
    paddingTop: 12,
    paddingBottom: 14,
    gap: 4,
  },
  pressed: { opacity: 0.6 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  swatch: { width: 13, height: 17, borderWidth: 1.5, borderColor: colors.ink, borderRadius: 2 },
  title: { flex: 1 },
  pagesRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tag: {
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingTop: 2,
    backgroundColor: colors.paperDeep,
  },
  tagText: { fontSize: 12.5, lineHeight: 17 },
  note: { marginTop: 2 },
  remove: { marginTop: 10, marginLeft: 6 },
  // kept for list separators drawn by the parent
  rule: { height: LINE },
});
