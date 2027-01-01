import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, StyleSheet } from 'react-native';

import { Glow, Screen } from '@/components/Backdrop';
import { IconButton } from '@/components/Button';
import { Page } from '@/components/Page';
import { ReadingForm } from '@/components/ReadingForm';
import { ScreenHeader } from '@/components/ScreenHeader';
import { haptics } from '@/lib/haptics';
import { useEscapeKey } from '@/lib/pressable';
import { useLayout } from '@/lib/useLayout';
import { useLibrary } from '@/store/library';
import { colors, coverKeys, ribbonFor } from '@/theme';

export default function NewReadingScreen() {
  const router = useRouter();
  const { wide } = useLayout();
  const size = wide ? 'split' : 'form';
  const addReading = useLibrary((state) => state.addReading);
  const count = useLibrary((state) => state.readings.length);

  // a different colour each time, so the shelf fills up with variety
  const cover = coverKeys[count % coverKeys.length];

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  useEscapeKey(close);

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <Screen>
        <Glow size={520} strength={0.3} style={styles.glow} />
        <ScreenHeader
          size={size}
          eyebrow="A new reading"
          title="Put it on the desk"
          left={
            <IconButton icon="close" onPress={close} accessibilityLabel="Close without adding" testID="close-new" />
          }
        />
        <Page size={size} bottomSpace={48} toScreenEdge>
          <ReadingForm
            mode="new"
            submitLabel="Put it on the desk"
            initial={{
              title: '',
              author: '',
              kind: 'book',
              totalPages: null,
              startPage: 0,
              cover,
              ribbon: ribbonFor[cover],
            }}
            onSubmit={(values) => {
              addReading(values);
              haptics.success();
              close();
            }}
          />
        </Page>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  glow: { top: -300, right: -220 },
});
