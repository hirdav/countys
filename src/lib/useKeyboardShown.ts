import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

/**
 * Whether the on-screen keyboard is up.
 *
 * The keyboard rises from the bottom edge of the screen and covers the system
 * navigation bar or home indicator, so while it is up there is no bottom safe
 * area left to keep clear.
 */
export function useKeyboardShown(): boolean {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    // a browser lays the page out around its own keyboard
    if (Platform.OS === 'web') return;
    // iOS says so before the keyboard moves, which lets the page move with it
    const [show, hide] =
      Platform.OS === 'ios'
        ? (['keyboardWillShow', 'keyboardWillHide'] as const)
        : (['keyboardDidShow', 'keyboardDidHide'] as const);
    const onShow = Keyboard.addListener(show, () => setShown(true));
    const onHide = Keyboard.addListener(hide, () => setShown(false));
    return () => {
      onShow.remove();
      onHide.remove();
    };
  }, []);

  return shown;
}
