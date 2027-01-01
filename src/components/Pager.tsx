import { LinearGradient } from 'expo-linear-gradient';
import { useState, type RefObject } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { pageWindow } from '@/domain/paging';
import { isHovered } from '@/lib/pressable';
import { useLayout } from '@/lib/useLayout';
import type { PagerState } from '@/lib/usePager';
import { colors, fill, gradients } from '@/theme';

import { IconButton } from './Button';
import { usePageScroll, type ViewRef } from './Page';
import { Txt } from './Txt';

/** How a browser is told which page number is the open one. React Native has no such prop; there the label says it. */
const currentPage = Platform.OS === 'web' ? ({ 'aria-current': 'page' } as object) : null;

/** Size of one button, and the space between two. */
const BUTTON = 42;
const GAP = 4;
/** Width needed for the two arrows with `slots` page numbers between them. */
const widthFor = (slots: number) => (slots + 2) * BUTTON + (slots + 1) * GAP;

/**
 * Turns the pages of a long list: arrows at each end, page numbers between
 * them, and a line saying which page this is and what is on it. It shows as
 * many numbers as its width allows, down to none on the narrowest screens, and
 * it is not there at all when the list fits on one page.
 */
export function Pager({
  pager,
  anchor,
  label,
  caption,
}: {
  pager: PagerState;
  /** The top of the list being paged. Turning the page brings it back into view. */
  anchor: RefObject<ViewRef | null>;
  /** What the pages are of, for a screen reader: "the diary". */
  label: string;
  /** What this page holds: "3 – 9 Mar 2027", "Entries 11–20 of 64". */
  caption?: string;
}) {
  const { page, pages, go } = pager;
  const { mainWidth } = useLayout();
  const bringIntoView = usePageScroll();
  // until it has been measured, assume the column it is most likely to sit in
  const [measured, setMeasured] = useState<number | null>(null);

  if (pages <= 1) return null;

  const width = measured ?? mainWidth;
  const slots = width >= widthFor(7) ? 7 : width >= widthFor(5) ? 5 : 0;

  const turnTo = (to: number) => {
    go(to);
    bringIntoView(anchor.current);
  };

  return (
    <View
      role="navigation"
      accessibilityLabel={`Pages of ${label}`}
      style={styles.wrap}
      onLayout={(event) => setMeasured(event.nativeEvent.layout.width)}
      testID="pager">
      <View style={styles.row}>
        <IconButton
          icon="left"
          size={BUTTON}
          disabled={page === 1}
          onPress={() => turnTo(page - 1)}
          accessibilityLabel="Previous page"
          testID="pager-previous"
        />

        {slots === 0 ? (
          <Txt variant="bodyStrong" style={styles.compact}>
            {page} / {pages}
          </Txt>
        ) : (
          pageWindow(page, pages, slots).map((slot, i) =>
            slot == null ? (
              <View key={`gap${i}`} style={styles.number}>
                <Txt variant="bodyStrong" color={colors.textFaint}>
                  …
                </Txt>
              </View>
            ) : (
              <Pressable
                key={slot}
                // pressing the page that is already open just goes back to the top of it
                onPress={() => turnTo(slot)}
                accessibilityRole="button"
                accessibilityLabel={slot === page ? `Page ${slot}, this page` : `Page ${slot}`}
                {...(slot === page ? currentPage : null)}
                testID={`pager-${slot}`}
                style={(state) => [
                  styles.number,
                  slot !== page && isHovered(state) && styles.hovered,
                  state.pressed && styles.pressed,
                ]}>
                {slot === page && <LinearGradient colors={gradients.orange} style={fill} />}
                <Txt variant="bodyStrong" color={slot === page ? colors.white : colors.textDim}>
                  {slot}
                </Txt>
              </Pressable>
            )
          )
        )}

        <IconButton
          icon="right"
          size={BUTTON}
          disabled={page === pages}
          onPress={() => turnTo(page + 1)}
          accessibilityLabel="Next page"
          testID="pager-next"
        />
      </View>

      <Txt variant="small" color={colors.textFaint} style={styles.caption} testID="pager-caption">
        Page {page} of {pages}
        {caption != null && caption !== '' ? ` · ${caption}` : ''}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 20, alignItems: 'center', gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: GAP },
  number: {
    width: BUTTON,
    height: BUTTON,
    borderRadius: BUTTON / 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  hovered: { backgroundColor: 'rgba(255,255,255,0.12)' },
  pressed: { opacity: 0.8 },
  compact: { minWidth: 76, textAlign: 'center' },
  caption: { textAlign: 'center' },
});
