import { usePathname } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { useLibrary } from '@/store/library';
import { APP_NAME } from '@/theme';

const TABS: Record<string, string> = { '/': 'Shelf', '/diary': 'Diary', '/tally': 'Tally', '/new': 'New reading' };

/**
 * Names the browser tab after the screen that is open, so tabs, history and
 * bookmarks say where they lead. Native has no such title and ignores this.
 */
export function useDocumentTitle() {
  const pathname = usePathname();
  const readings = useLibrary((state) => state.readings);

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    let screen: string | undefined = TABS[pathname];
    const [, section, id] = pathname.split('/');
    const reading = id != null ? readings.find((r) => r.id === id) : undefined;
    if (reading) {
      if (section === 'reading') screen = reading.title;
      else if (section === 'log') screen = `Entry for ${reading.title}`;
      else if (section === 'edit') screen = `Edit ${reading.title}`;
    }

    document.title = screen ? `${screen} · ${APP_NAME}` : APP_NAME;
  }, [pathname, readings]);
}
