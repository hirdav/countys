import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, MAX_PAGE_WIDTH } from '@/theme';

import { Txt } from './Txt';

export interface ScreenHeaderProps {
  /** Small line above the title. */
  eyebrow?: string;
  title: string;
  /** Second line of a large headline, set in grey. */
  subtitle?: string;
  left?: ReactNode;
  right?: ReactNode;
  /** Drawn to the right of a large headline, sitting on its bottom edge. */
  accessory?: ReactNode;
  /**
   * `large` is the opening of a tab: accessories on top, then a two-tone
   * headline. The default is a single bar with the title between two buttons.
   */
  large?: boolean;
}

/** The top of every screen. It also keeps content clear of the status bar. */
export function ScreenHeader({
  eyebrow,
  title,
  subtitle,
  left,
  right,
  accessory,
  large = false,
}: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();

  if (large) {
    return (
      <View style={[styles.wrap, { paddingTop: insets.top + 10 }]}>
        <View style={styles.measure}>
          <View style={styles.bar}>
            <View style={styles.leftGrow}>{left}</View>
            {right}
          </View>
          <View style={styles.headlineRow}>
            <View style={styles.headline}>
              <Txt variant="display" accessibilityRole="header">
                {title}
              </Txt>
              {subtitle != null && (
                <Txt variant="display" color={colors.textFaint}>
                  {subtitle}
                </Txt>
              )}
            </View>
            {accessory}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + 10 }]}>
      <View style={[styles.measure, styles.bar]}>
        {left ?? <View style={styles.spacer} />}
        <View style={styles.titles}>
          {eyebrow != null && (
            <Txt variant="label" color={colors.textDim} numberOfLines={1}>
              {eyebrow}
            </Txt>
          )}
          <Txt variant="heading" numberOfLines={1} accessibilityRole="header">
            {title}
          </Txt>
          {subtitle != null && subtitle !== '' && (
            <Txt variant="small" color={colors.textDim} numberOfLines={1}>
              {subtitle}
            </Txt>
          )}
        </View>
        {right ?? <View style={styles.spacer} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 20, paddingBottom: 12 },
  measure: { width: '100%', maxWidth: MAX_PAGE_WIDTH, alignSelf: 'center' },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46 },
  leftGrow: { flex: 1 },
  headlineRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 18 },
  headline: { flex: 1 },
  titles: { flex: 1, alignItems: 'center' },
  spacer: { width: 44 },
});
