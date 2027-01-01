import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { KeyboardAvoidingView, StyleSheet } from 'react-native';

import { DiaryCover } from '@/components/DiaryCover';
import { RoundButton } from '@/components/InkButton';
import { Page } from '@/components/Page';
import { ReadingForm } from '@/components/ReadingForm';
import { haptics } from '@/lib/haptics';
import { useLibrary } from '@/store/library';
import { colors, coverKeys, ribbonFor } from '@/theme';

export default function NewReadingScreen() {
  const router = useRouter();
  const addReading = useLibrary((state) => state.addReading);
  const count = useLibrary((state) => state.readings.length);

  // a different cloth each time, so the desk fills up with colour
  const cover = coverKeys[count % coverKeys.length];
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <StatusBar style="light" />
      <DiaryCover
        eyebrow="A new reading"
        title="Put it on the desk"
        left={<RoundButton icon="close" onPress={close} accessibilityLabel="Close without adding" testID="close-new" />}
      />
      <Page bottomSpace={48} toScreenEdge>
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
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
});
