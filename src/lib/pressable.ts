import { useEffect } from 'react';
import { Platform, type PressableStateCallbackType } from 'react-native';

/**
 * Whether the pointer is over a Pressable. Only the web reports it, and React
 * Native's own types do not know about it, so it is read through here.
 */
export function isHovered(state: PressableStateCallbackType): boolean {
  return (state as PressableStateCallbackType & { hovered?: boolean }).hovered === true;
}

/** On the web, let the Escape key do what the close button does. */
export function useEscapeKey(onEscape: () => void) {
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onEscape();
    };
    // caught on the way down: a text field keeps its key presses from bubbling back up
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  });
}
