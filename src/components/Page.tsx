import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewProps } from 'react-native';

import { MAX_PAGE_WIDTH } from '@/theme';

import { Paper } from './Surface';

/** The scrolling paper page under the cover. `overlay` floats above the scroll (for the "new" note). */
export function Page({
  children,
  overlay,
  bottomSpace = 32,
  ...scroll
}: ScrollViewProps & { overlay?: ReactNode; bottomSpace?: number }) {
  return (
    <Paper style={styles.paper}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        {...scroll}
        contentContainerStyle={[styles.content, { paddingBottom: bottomSpace }]}>
        <View style={styles.measure}>{children}</View>
      </ScrollView>
      {overlay}
    </Paper>
  );
}

const styles = StyleSheet.create({
  paper: { flex: 1 },
  content: { paddingHorizontal: 18, paddingTop: 22 },
  measure: { width: '100%', maxWidth: MAX_PAGE_WIDTH, alignSelf: 'center' },
});
