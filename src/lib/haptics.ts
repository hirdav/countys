import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * Small physical cues: a tick per page, a thump for the stamp. Haptics are a
 * nicety, so every call is allowed to fail silently (web, or a device without
 * a vibration motor).
 */
const enabled = Platform.OS !== 'web';

const quietly = (run: () => Promise<unknown>) => {
  if (!enabled) return;
  run().catch(() => {});
};

export const haptics = {
  tick: () => quietly(() => Haptics.selectionAsync()),
  thump: () => quietly(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)),
  success: () => quietly(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
};
