import type { ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PAGE_MAX, useLayout, type PageSize } from '@/lib/useLayout';

/**
 * The scrolling body of a screen. `overlay` floats above the scroll.
 * `size` caps how wide the content grows: `full` for screens that spread out
 * into columns, `split` for a task with a side panel, `form` for one column.
 * Set `toScreenEdge` on pages with no tab bar beneath them, so the last line
 * clears the system navigation bar.
 */
export function Page({
  children,
  overlay,
  size = 'full',
  bottomSpace = 32,
  toScreenEdge = false,
  ...scroll
}: ScrollViewProps & {
  overlay?: ReactNode;
  size?: PageSize;
  bottomSpace?: number;
  toScreenEdge?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const { gutter, roomy } = useLayout();
  const paddingBottom = bottomSpace + (toScreenEdge ? insets.bottom : 0) + (roomy ? 24 : 0);

  return (
    <View style={styles.page}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        // a browser window is expected to show where you are on the page
        showsVerticalScrollIndicator={Platform.OS === 'web'}
        {...scroll}
        contentContainerStyle={[styles.content, { paddingBottom, paddingHorizontal: gutter }]}>
        <View style={[styles.measure, { maxWidth: PAGE_MAX[size] }]}>{children}</View>
      </ScrollView>
      {overlay}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { paddingTop: 8 },
  measure: { width: '100%', alignSelf: 'center' },
});
