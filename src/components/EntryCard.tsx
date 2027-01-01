import { Pressable, StyleSheet, View } from 'react-native';

import { pagesIn } from '@/domain/stats';
import type { Session } from '@/domain/types';
import { isHovered } from '@/lib/pressable';
import { colors } from '@/theme';

import { IconButton } from './Button';
import { Card } from './Card';
import { Pill, type PillTone } from './Pill';
import { Txt } from './Txt';

/** `p. 190 → 214`, plus a short tag for what kind of entry it was. */
function describe(session: Session): { pages: string; tag: string; tone: PillTone } {
  const gained = pagesIn(session);
  if (gained > 0) {
    return { pages: `p. ${session.fromPage} → ${session.toPage}`, tag: `+${gained}`, tone: 'orange' };
  }
  if (session.toPage < session.fromPage) {
    return { pages: `p. ${session.fromPage} → ${session.toPage}`, tag: 'corrected', tone: 'outline' };
  }
  return { pages: `p. ${session.toPage}`, tag: 'note', tone: 'outline' };
}

export interface EntryCardProps {
  session: Session;
  /** The day it was written, for lists that are not already grouped by day. */
  date?: string;
  /** Name of the reading, when the list mixes several. */
  title?: string;
  /** Cover colour of that reading, shown as a dot beside its name. */
  swatch?: string;
  onPress?: () => void;
  onRemove?: () => void;
}

/** One entry in the diary: what was read, how far, and what the reader wrote about it. */
export function EntryCard({ session, date, title, swatch, onPress, onRemove }: EntryCardProps) {
  const { pages, tag, tone } = describe(session);

  return (
    <View testID={`entry-${session.id}`}>
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole={onPress ? 'button' : undefined}
        style={(state) => [onPress != null && isHovered(state) && styles.hovered, state.pressed && styles.pressed]}>
        <Card round={22} style={styles.card}>
          {title != null && (
            <View style={styles.titleRow}>
              {swatch != null && <View style={[styles.swatch, { backgroundColor: swatch }]} />}
              <Txt variant="bodyStrong" numberOfLines={1} style={styles.title}>
                {title}
              </Txt>
            </View>
          )}
          <View style={[styles.pagesRow, onRemove != null && styles.besideRemove]}>
            {date != null && (
              <Txt variant="bodyStrong" style={styles.date}>
                {date}
              </Txt>
            )}
            <Txt variant="body" color={colors.textDim} style={styles.pages}>
              {pages}
            </Txt>
            <Pill label={tag} tone={tone} />
          </View>
          {session.note !== '' && (
            <Txt variant="note" style={styles.note}>
              {session.note}
            </Txt>
          )}
        </Card>
      </Pressable>
      {/* a sibling of the card, so a press on it can never also open the card */}
      {onRemove && (
        <IconButton
          icon="trash"
          size={34}
          onPress={onRemove}
          accessibilityLabel="Remove this entry"
          style={styles.remove}
          testID={`remove-${session.id}`}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: 16, paddingVertical: 14, gap: 8 },
  hovered: { transform: [{ translateY: -2 }] },
  pressed: { opacity: 0.86 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  swatch: { width: 10, height: 10, borderRadius: 5 },
  title: { flex: 1 },
  pagesRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 26 },
  besideRemove: { paddingRight: 44 },
  date: { fontSize: 14.5 },
  pages: { flex: 1, fontSize: 14.5 },
  note: { marginTop: 2 },
  remove: { position: 'absolute', top: 10, right: 12 },
});
