import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { nextMilestone, summarise } from '@/domain/stats';
import { isHovered } from '@/lib/pressable';
import { RAIL_WIDTH, SIDEBAR_WIDTH, useLayout } from '@/lib/useLayout';
import { useLibrary } from '@/store/library';
import { useToday } from '@/store/useToday';
import { APP_NAME, colors, fill, gradients } from '@/theme';

import { IconButton, PillButton } from './Button';
import { Card } from './Card';
import { Icon, type IconName } from './Icon';
import { Mascot, type MascotPose } from './Mascot';
import { Txt } from './Txt';

type TabPath = '/' | '/diary' | '/tally';

const TABS: { path: TabPath; label: string; icon: IconName }[] = [
  { path: '/', label: 'Shelf', icon: 'shelf' },
  { path: '/diary', label: 'Diary', icon: 'diary' },
  { path: '/tally', label: 'Tally', icon: 'chart' },
];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** The beaver's face in an orange tile: the app's mark. */
function BrandMark() {
  return (
    <View style={styles.mark}>
      <LinearGradient colors={gradients.orange} style={fill} />
      <Mascot pose="peek" height={34} />
    </View>
  );
}

/**
 * Navigation for screens with room at the side: a tablet held sideways, a
 * browser window. It replaces the bottom tab bar, stays put while the page
 * beside it changes, and shrinks to a rail of icons when space is tighter.
 */
export function SideNav() {
  const { nav, short } = useLayout();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const router = useRouter();
  const readings = useLibrary((state) => state.readings);
  const sessions = useLibrary((state) => state.sessions);
  const today = useToday();
  const summary = useMemo(() => summarise(readings, sessions, today), [readings, sessions, today]);

  if (nav === 'bar') return null;
  const rail = nav === 'rail';

  // a reading, its entry sheet and the forms all belong to the shelf
  const current: TabPath = pathname.startsWith('/diary') ? '/diary' : pathname.startsWith('/tally') ? '/tally' : '/';
  const onATab = TABS.some((tab) => tab.path === pathname);

  const open = (path: TabPath) => {
    if (path === pathname) return;
    // from a page stacked on top of the tabs, go back down to them rather than piling up another copy
    if (onATab) router.navigate(path);
    else router.dismissTo(path);
  };
  const addReading = () => router.push('/new');

  // the screens talk about today; down here the beaver keeps an eye on the long climb
  const climb = nextMilestone(summary.totalPages);
  let pose: MascotPose = 'hello';
  let line = 'Add something to read and I will keep your place.';
  if (summary.totalPages > 0) {
    pose = summary.pagesToday > 0 ? 'cheer' : 'reading';
    line = `${plural(climb.pagesLeft, 'page')} to go to ${climb.target.toLocaleString('en-US')}.`;
  } else if (readings.length > 0) {
    pose = 'reading';
    line = `First stop: ${climb.target} pages.`;
  }

  const pad = rail ? 10 : 20;

  return (
    // it stands on the left edge of the window, so it is the one to clear a notch there
    <View role="navigation" style={[styles.side, { width: (rail ? RAIL_WIDTH : SIDEBAR_WIDTH) + insets.left }]}>
      {/* if the window is too short to hold it all, it scrolls rather than lose its last buttons */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          rail && styles.rail,
          {
            paddingTop: insets.top + (short ? 12 : 24),
            paddingBottom: insets.bottom + (short ? 12 : 20),
            paddingLeft: insets.left + pad,
            paddingRight: pad,
          },
        ]}>
        <View style={[styles.brand, rail && styles.brandRail, short && styles.brandShort]}>
          <BrandMark />
          {!rail && <Txt variant="title">{APP_NAME}</Txt>}
        </View>

        <View style={styles.items} accessibilityRole="tablist">
          {TABS.map((tab) => {
            const focused = tab.path === current;
            const ink = focused ? colors.white : colors.textDim;
            return (
              <Pressable
                key={tab.path}
                onPress={() => open(tab.path)}
                accessibilityRole="tab"
                aria-selected={focused}
                accessibilityLabel={tab.label}
                style={(state) => [
                  styles.item,
                  rail && styles.itemRail,
                  rail && short && styles.itemRailShort,
                  !focused && isHovered(state) && styles.itemHover,
                  state.pressed && styles.pressed,
                ]}>
                {focused && <LinearGradient colors={gradients.orange} style={fill} />}
                <Icon name={tab.icon} size={rail ? 22 : 20} color={ink} />
                <Txt variant={rail ? 'label' : 'bodyStrong'} color={ink}>
                  {tab.label}
                </Txt>
              </Pressable>
            );
          })}
        </View>

        {rail ? (
          <IconButton
            icon="plus"
            tone="white"
            size={48}
            onPress={addReading}
            accessibilityLabel="Add a new reading"
            style={short ? styles.addShort : styles.add}
            testID="nav-add-reading"
          />
        ) : (
          <PillButton
            label="Add a reading"
            icon="plus"
            tone="white"
            onPress={addReading}
            style={short ? styles.addShort : styles.add}
            testID="nav-add-reading"
          />
        )}

        <View style={styles.spacer} />

        {!rail && (
          <Card round={24} style={styles.note}>
            <Mascot pose={pose} height={64} />
            <Txt variant="small" color={colors.textDim} style={styles.noteText}>
              {line}
            </Txt>
          </Card>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  side: { borderRightWidth: 1, borderRightColor: colors.hairline, backgroundColor: colors.bg },
  // at least as tall as the window, so the note can sit at the bottom when there is room
  content: { flexGrow: 1 },
  rail: { alignItems: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 30, paddingLeft: 4 },
  brandRail: { paddingLeft: 0 },
  brandShort: { marginBottom: 14 },
  mark: {
    width: 42,
    height: 42,
    borderRadius: 14,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  items: { gap: 6, alignSelf: 'stretch' },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 24,
    overflow: 'hidden',
  },
  itemRail: { flexDirection: 'column', justifyContent: 'center', gap: 3, height: 62, paddingHorizontal: 0, borderRadius: 22 },
  itemRailShort: { height: 54 },
  itemHover: { backgroundColor: colors.surfaceHigh },
  pressed: { opacity: 0.8 },
  add: { marginTop: 22 },
  addShort: { marginTop: 12 },
  spacer: { flex: 1, minHeight: 16 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  noteText: { flex: 1 },
});
