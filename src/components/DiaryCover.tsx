import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { CoverKey } from '@/domain/types';
import { colors, covers, LINE, MAX_PAGE_WIDTH } from '@/theme';

import { Ribbon } from './Ribbon';
import { Sheet } from './Sheet';
import { Grain } from './Surface';
import { Txt } from './Txt';

export interface DiaryCoverProps {
  cover?: CoverKey;
  /** Typewritten line on the cover label. */
  eyebrow: string;
  title: string;
  /** `hand` looks written onto the label; `print` looks typeset (used for book titles). */
  titleStyle?: 'hand' | 'print';
  subtitle?: string;
  left?: ReactNode;
  right?: ReactNode;
  /** Bookmark ribbons hanging from the cover over the page. */
  ribbons?: boolean;
}

/**
 * The top of every screen: the cloth cover of the diary, with its spine down
 * the left side and a paper label stuck on it that says which page is open.
 */
export function DiaryCover({
  cover = 'green',
  eyebrow,
  title,
  titleStyle = 'hand',
  subtitle,
  left,
  right,
  ribbons = false,
}: DiaryCoverProps) {
  const insets = useSafeAreaInsets();
  const style = covers[cover];

  return (
    <View style={[styles.cover, { backgroundColor: style.base, paddingTop: insets.top + 12 }]}>
      <Grain opacity={0.8} />
      <View style={[styles.spine, { backgroundColor: style.spine }]} />
      <View style={styles.row}>
        {left}
        <Sheet offset={3} round={6} grain style={styles.label} contentStyle={styles.labelInner}>
          <Txt variant="label" color={colors.inkSoft} numberOfLines={1}>
            {eyebrow}
          </Txt>
          <Txt
            variant={titleStyle === 'hand' ? 'handLarge' : 'title'}
            numberOfLines={2}
            adjustsFontSizeToFit={titleStyle === 'hand'}
            minimumFontScale={0.75}
            style={titleStyle === 'print' && styles.printTitle}>
            {title}
          </Txt>
          {subtitle != null && subtitle !== '' && (
            <Txt variant="bodyItalic" color={colors.inkSoft} numberOfLines={1} style={styles.subtitle}>
              {subtitle}
            </Txt>
          )}
        </Sheet>
        {right}
      </View>
      {ribbons && (
        <View style={styles.ribbons}>
          <Ribbon color={colors.yellow} length={30} />
          <Ribbon color={colors.blue} length={44} />
          <Ribbon color={colors.red} length={36} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    paddingBottom: 18,
    paddingLeft: 30,
    paddingRight: 16,
    borderBottomWidth: LINE,
    borderColor: colors.ink,
    zIndex: 2,
  },
  spine: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 16,
    borderRightWidth: LINE,
    borderColor: colors.ink,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
    maxWidth: MAX_PAGE_WIDTH,
    alignSelf: 'center',
  },
  label: { flex: 1, transform: [{ rotate: '-0.7deg' }] },
  labelInner: { paddingHorizontal: 14, paddingTop: 9, paddingBottom: 8 },
  printTitle: { marginTop: 2 },
  subtitle: { fontSize: 14.5, lineHeight: 19, marginTop: 1 },
  ribbons: {
    position: 'absolute',
    right: 26,
    bottom: -46,
    height: 46,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    pointerEvents: 'none',
  },
});
