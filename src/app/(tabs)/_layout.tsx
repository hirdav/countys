import { Tabs } from 'expo-router/js-tabs';

import { DiaryTabBar } from '@/components/DiaryTabBar';
import { colors } from '@/theme';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <DiaryTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.paper } }}>
      <Tabs.Screen name="index" options={{ title: 'Shelf' }} />
      <Tabs.Screen name="diary" options={{ title: 'Diary' }} />
      <Tabs.Screen name="tally" options={{ title: 'Tally' }} />
    </Tabs>
  );
}
