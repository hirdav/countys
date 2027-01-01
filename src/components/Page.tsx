import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MAX_PAGE_WIDTH } from '@/theme';

/**
 * The scrolling body of a screen. `overlay` floats above the scroll.
 * Set `toScreenEdge` on pages with no tab bar beneath them, so the last line
 * clears the system navigation bar.
 */
export function Page({
  children,
  overlay,
  bottomSpace = 32,
  toScreenEdge = false,
  ...scroll
}: ScrollViewProps & { overlay?: ReactNode; bottomSpace?: number; toScreenEdge?: boolean }) {
  const insets = useSafeAreaInsets();
  const paddingBottom = bottomSpace + (toScreenEdge ? insets.bottom : 0);

  return (
    <View style={styles.page}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        {...scroll}
        contentContainerStyle={[styles.content, { paddingBottom }]}>
        <View style={styles.measure}>{children}</View>
      </ScrollView>
      {overlay}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 8 },
  measure: { width: '100%', maxWidth: MAX_PAGE_WIDTH, alignSelf: 'center' },
});
