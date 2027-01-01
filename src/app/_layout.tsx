import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SideNav } from '@/components/SideNav';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { useLibrary } from '@/store/library';
import { colors, fontAssets } from '@/theme';

// Keep the splash up until the typefaces and the saved diary are both ready,
// so the first thing on screen is the finished page, not a flash of fallbacks.
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const hydrated = useLibrary((state) => state.hydrated);
  const ready = (fontsLoaded || fontError != null) && hydrated;
  useDocumentTitle();

  useEffect(() => {
    if (!ready) return;
    SplashScreen.hideAsync().catch(() => {});
    // the web page has its own loading mark (public/index.html), which has done its job now
    if (Platform.OS === 'web') document.getElementById('boot')?.remove();
  }, [ready]);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      {/* the app is dark everywhere, so the status bar icons are always light */}
      <StatusBar style="light" />
      {/* On a wide window the navigation stands beside the screens and stays put while they change. */}
      <View style={styles.shell}>
        <SideNav />
        <View style={styles.stage}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.bg },
            }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="reading/[id]" />
            <Stack.Screen name="new" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="edit/[id]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="log/[id]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="+not-found" />
          </Stack>
        </View>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, flexDirection: 'row', backgroundColor: colors.bg },
  stage: { flex: 1, minWidth: 0 },
});
