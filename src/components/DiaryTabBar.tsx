import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Rect } from 'react-native-svg';

import { colors, LINE } from '@/theme';

import { Desk } from './Surface';
import { Txt } from './Txt';

type Pattern = 'stripes' | 'dots' | 'plaid';

const TABS: Record<string, { label: string; pattern: Pattern }> = {
  index: { label: 'Shelf', pattern: 'stripes' },
  diary: { label: 'Diary', pattern: 'dots' },
  tally: { label: 'Tally', pattern: 'plaid' },
};

const W = 120;
const H = 64;

/** The printed papers the page markers are cut from. */
function PatternFill({ pattern }: { pattern: Pattern }) {
  const shapes = [];
  if (pattern === 'stripes') {
    shapes.push(<Rect key="bg" width={W} height={H} fill={colors.pink} />);
    for (let x = 10; x < W; x += 24) {
      shapes.push(<Rect key={x} x={x} width={11} height={H} fill={colors.lilac} />);
    }
  } else if (pattern === 'dots') {
    shapes.push(<Rect key="bg" width={W} height={H} fill={colors.blue} />);
    for (let row = 0; row * 19 < H + 10; row++) {
      for (let x = row % 2 ? 2 : 13; x < W + 10; x += 22) {
        shapes.push(<Circle key={`${row}-${x}`} cx={x} cy={8 + row * 19} r={6} fill={colors.red} />);
      }
    }
  } else {
    shapes.push(<Rect key="bg" width={W} height={H} fill={colors.orange} />);
    for (let x = 12; x < W; x += 26) {
      shapes.push(<Rect key={`v${x}`} x={x} width={8} height={H} fill={colors.yellow} />);
    }
    for (let y = 10; y < H; y += 22) {
      shapes.push(<Rect key={`h${y}`} y={y} width={W} height={7} fill={colors.yellow} opacity={0.85} />);
      shapes.push(<Rect key={`l${y}`} y={y + 10} width={W} height={1.5} fill={colors.red} />);
    }
  }
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMin slice">
      {shapes}
    </Svg>
  );
}

/**
 * Navigation as page markers: patterned tabs sticking out of the bottom of the
 * page block onto the desk. The open section's tab is pulled out further.
 */
export function DiaryTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <Desk style={{ paddingBottom: Math.max(insets.bottom, 6) }}>
      {/* the bottom edge of the page block */}
      <View style={styles.pages}>
        <View style={styles.leaf} />
        <View style={styles.leaf} />
      </View>

      <View style={styles.row} accessibilityRole="tablist">
        {state.routes.map((route, index) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const focused = state.index === index;

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={tab.label}
              style={styles.slot}>
              <View style={[styles.shadow, { height: focused ? 52 : 38 }]} />
              <View style={[styles.tab, { height: focused ? 52 : 38 }]}>
                <PatternFill pattern={tab.pattern} />
                <View style={[styles.plate, focused && styles.plateFocused]}>
                  <Txt variant="label" style={focused ? styles.labelFocused : styles.label}>
                    {tab.label}
                  </Txt>
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>
    </Desk>
  );
}

const styles = StyleSheet.create({
  pages: {
    height: 11,
    backgroundColor: colors.paperDeep,
    borderTopWidth: LINE,
    borderBottomWidth: LINE,
    borderColor: colors.ink,
    justifyContent: 'space-evenly',
    zIndex: 2,
  },
  leaf: { height: 1, backgroundColor: colors.ink, opacity: 0.35 },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    height: 60,
    paddingHorizontal: 20,
    marginTop: -LINE,
  },
  slot: { flex: 1, maxWidth: 124, height: 60 },
  shadow: {
    position: 'absolute',
    left: 4,
    right: -4,
    top: 4,
    backgroundColor: colors.ink,
    borderBottomLeftRadius: 9,
    borderBottomRightRadius: 9,
    opacity: 0.9,
  },
  tab: {
    borderWidth: LINE,
    borderColor: colors.ink,
    borderBottomLeftRadius: 9,
    borderBottomRightRadius: 9,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  plate: {
    position: 'absolute',
    bottom: 6,
    backgroundColor: colors.paper,
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: 4,
    paddingHorizontal: 9,
    paddingTop: 3,
    paddingBottom: 1,
  },
  plateFocused: { backgroundColor: colors.yellow, bottom: 9, paddingHorizontal: 11, paddingTop: 5, paddingBottom: 3 },
  label: { color: colors.inkSoft },
  labelFocused: { color: colors.ink, fontSize: 13, lineHeight: 16 },
});
