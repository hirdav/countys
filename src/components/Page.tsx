import { createContext, useCallback, useContext, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewProps,
} from 'react-native';

import { PAGE_MAX, useLayout, type PageSize } from '@/lib/useLayout';
import { colors } from '@/theme';

/** A mounted view, as a ref to one holds it. */
export type ViewRef = ComponentRef<typeof View>;

/** Scrolls the page until the given view is at the top of it. */
type BringIntoView = (target: ViewRef | null) => void;

const PageScroll = createContext<BringIntoView>(() => {});

/** For anything inside a Page that needs to move the page, such as turning to another page of a list. */
export const usePageScroll = () => useContext(PageScroll);

/**
 * The scrolling body of a screen.
 *
 * `size` caps how wide the content grows: `full` for screens that spread out
 * into columns, `split` for a task with a side panel, `form` for one column.
 *
 * `header` is a headline that stays put above the scroll while there is height
 * to spare; in a short window it scrolls away with the content, so the page is
 * not mostly headline.
 */
export function Page({
  children,
  header,
  size = 'full',
  bottomSpace = 32,
  ...scroll
}: ScrollViewProps & {
  header?: ReactNode;
  size?: PageSize;
  bottomSpace?: number;
}) {
  const { gutter, roomy, short } = useLayout();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const content = useRef<ViewRef>(null);
  const headerScrolls = header != null && short;
  // once the page has moved, a hairline marks the edge its content slides under
  const [scrolled, setScrolled] = useState(false);
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const moved = event.nativeEvent.contentOffset.y > 2;
    if (moved !== scrolled) setScrolled(moved);
    scroll.onScroll?.(event);
  };

  const bringIntoView = useCallback<BringIntoView>((target) => {
    const toTop = () => scroller.current?.scrollTo({ y: 0, animated: true });
    if (!target || !content.current) return toTop();
    target.measureLayout(
      content.current,
      // a little air above it, so it does not sit hard against the edge
      (_x: number, y: number) => scroller.current?.scrollTo({ y: Math.max(0, y - 12), animated: true }),
      toTop
    );
  }, []);

  return (
    <PageScroll.Provider value={bringIntoView}>
      <View style={styles.page}>
        {!headerScrolls && header}
        <View style={styles.window}>
          <ScrollView
            ref={scroller}
            keyboardShouldPersistTaps="handled"
            // a browser window is expected to show where you are on the page
            showsVerticalScrollIndicator={Platform.OS === 'web'}
            scrollEventThrottle={32}
            {...scroll}
            onScroll={onScroll}
            contentContainerStyle={{ paddingBottom: bottomSpace + (roomy ? 24 : 0) }}>
            {/* one box holding everything that scrolls: positions inside the page are measured from it */}
            <View ref={content} collapsable={false}>
              {headerScrolls && header}
              <View style={[styles.body, { paddingHorizontal: gutter }]}>
                <View style={[styles.measure, { maxWidth: PAGE_MAX[size] }]}>{children}</View>
              </View>
            </View>
          </ScrollView>
          {scrolled && <View style={styles.edge} />}
        </View>
      </View>
    </PageScroll.Provider>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  // the scroll view is the page's window: nothing is drawn outside it
  window: { flex: 1, overflow: 'hidden' },
  edge: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.hairline,
    pointerEvents: 'none',
  },
  body: { paddingTop: 8 },
  measure: { width: '100%', alignSelf: 'center' },
});
