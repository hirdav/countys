import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fill, gradients } from '@/theme';

import { Icon, type IconName } from './Icon';
import { Txt } from './Txt';

const TABS: Record<string, { label: string; icon: IconName }> = {
  index: { label: 'Shelf', icon: 'shelf' },
  diary: { label: 'Diary', icon: 'diary' },
  tally: { label: 'Tally', icon: 'chart' },
};

/**
 * Navigation as one white capsule on its own strip of page at the bottom; the
 * open section lights up orange. The screen above ends where the strip begins,
 * so nothing is ever drawn behind the bar.
 */
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.wrap,
        {
          // the bar stands clear of the home indicator below and of notches at the sides
          paddingBottom: Math.max(insets.bottom, 14),
          paddingLeft: 22 + insets.left,
          paddingRight: 22 + insets.right,
        },
      ]}>
      {/* the page stops at the bar; a thin shadow softens the line where it does */}
      <LinearGradient colors={gradients.fadeToBg} style={styles.fade} />
      <View style={styles.bar} accessibilityRole="tablist">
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
              aria-selected={focused}
              accessibilityLabel={tab.label}
              style={styles.slot}>
              {focused && <LinearGradient colors={gradients.orange} style={fill} />}
              <Icon name={tab.icon} size={21} color={focused ? colors.white : colors.onWhiteDim} />
              <Txt variant="label" color={focused ? colors.white : colors.onWhiteDim}>
                {tab.label}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.bg, paddingTop: 6 },
  fade: { position: 'absolute', left: 0, right: 0, top: -10, height: 10, pointerEvents: 'none' },
  bar: {
    flexDirection: 'row',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 420,
    height: 66,
    padding: 6,
    borderRadius: 33,
    backgroundColor: colors.white,
  },
  slot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderRadius: 27,
    overflow: 'hidden',
  },
});
