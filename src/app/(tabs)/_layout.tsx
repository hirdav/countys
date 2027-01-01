import { Tabs } from 'expo-router/js-tabs';
import { Platform } from 'react-native';

import { TabBar } from '@/components/TabBar';
import { useLayout } from '@/lib/useLayout';
import { colors } from '@/theme';

export default function TabsLayout() {
  const { nav } = useLayout();

  return (
    <Tabs
      // In a browser, Back is expected to retrace every page visited. On a phone it
      // returns to the shelf first, and leaves the app from there.
      backBehavior={Platform.OS === 'web' ? 'fullHistory' : 'firstRoute'}
      // with room at the side, the side navigation takes over from the bottom bar
      tabBar={(props) => (nav === 'bar' ? <TabBar {...props} /> : null)}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="diary" />
      <Tabs.Screen name="tally" />
    </Tabs>
  );
}
