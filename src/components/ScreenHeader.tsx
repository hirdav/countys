import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PAGE_MAX, useLayout, type PageSize } from '@/lib/useLayout';
import { colors } from '@/theme';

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
  /** Matches the `size` of the Page underneath, so the two line up. */
  size?: PageSize;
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
  size = 'full',
}: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  const { gutter, roomy } = useLayout();

  const wrap = [
    styles.wrap,
    { paddingTop: insets.top + (roomy ? 22 : 10), paddingHorizontal: gutter },
  ];
  const measure = [styles.measure, { maxWidth: PAGE_MAX[size] }];

  if (large) {
    return (
      <View style={wrap}>
        <View style={measure}>
          <View style={styles.bar}>
            <View style={styles.leftGrow}>{left}</View>
            {right}
          </View>
          <View style={[styles.headlineRow, roomy && styles.headlineRowRoomy]}>
            <View style={styles.headline}>
              <Txt variant="display" accessibilityRole="header" style={roomy && styles.displayRoomy}>
                {title}
              </Txt>
              {subtitle != null && (
                <Txt variant="display" color={colors.textFaint} style={roomy && styles.displayRoomy}>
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
    <View style={wrap}>
      <View style={[measure, styles.bar]}>
        {left ?? <View style={styles.spacer} />}
        {/* centred between the buttons on a phone; beside the back button where there is room */}
        <View style={[styles.titles, roomy && styles.titlesRoomy]}>
          {eyebrow != null && (
            <Txt variant="label" color={colors.textDim} numberOfLines={1}>
              {eyebrow}
            </Txt>
          )}
          <Txt
            variant={roomy ? 'title' : 'heading'}
            numberOfLines={1}
            accessibilityRole="header">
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
  wrap: { paddingBottom: 12 },
  measure: { width: '100%', alignSelf: 'center' },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46 },
  leftGrow: { flex: 1 },
  headlineRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 18 },
  headlineRowRoomy: { marginTop: 10, marginBottom: 8 },
  headline: { flex: 1 },
  displayRoomy: { fontSize: 46, lineHeight: 50, letterSpacing: -1.7 },
  titles: { flex: 1, alignItems: 'center' },
  titlesRoomy: { alignItems: 'flex-start', marginLeft: 4 },
  spacer: { width: 44 },
});
