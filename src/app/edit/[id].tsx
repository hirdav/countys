import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, StyleSheet } from 'react-native';

import { Glow, Screen } from '@/components/Backdrop';
import { IconButton, PillButton } from '@/components/Button';
import { ConfirmSheet } from '@/components/ConfirmSheet';
import { MissingReading } from '@/components/MissingReading';
import { Page } from '@/components/Page';
import { ReadingForm } from '@/components/ReadingForm';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionLabel } from '@/components/SectionLabel';
import { useEscapeKey } from '@/lib/pressable';
import { useLayout } from '@/lib/useLayout';
import { useLibrary, useReading } from '@/store/library';
import { colors } from '@/theme';

export default function EditReadingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { roomy, wide } = useLayout();
  const size = wide ? 'split' : 'form';
  const reading = useReading(id);
  const updateReading = useLibrary((state) => state.updateReading);
  const removeReading = useLibrary((state) => state.removeReading);
  const [confirming, setConfirming] = useState(false);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  // while the "are you sure?" slip is up, Escape belongs to it
  useEscapeKey(() => {
    if (!confirming) close();
  });

  if (!reading) return <MissingReading />;

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <Screen>
        <Glow size={520} strength={0.3} style={styles.glow} />
        <ScreenHeader
          size={size}
          eyebrow="Edit"
          title={reading.title}
          left={<IconButton icon="close" onPress={close} accessibilityLabel="Close without saving" />}
        />
        <Page size={size} bottomSpace={48} toScreenEdge>
          <ReadingForm
            mode="edit"
            submitLabel="Save changes"
            currentPage={reading.currentPage}
            initial={{
              title: reading.title,
              author: reading.author,
              kind: reading.kind,
              totalPages: reading.totalPages,
              startPage: reading.startPage,
              cover: reading.cover,
              ribbon: reading.ribbon,
            }}
            onSubmit={({ title, author, kind, totalPages, cover, ribbon }) => {
              updateReading(reading.id, { title, author, kind, totalPages, cover, ribbon });
              close();
            }}
          />

          <SectionLabel style={styles.section}>Done with it for good?</SectionLabel>
          <PillButton
            label="Remove from the diary"
            icon="trash"
            tone="danger"
            onPress={() => setConfirming(true)}
            style={roomy && styles.removeRoomy}
            testID="remove-reading"
          />
        </Page>
      </Screen>

      <ConfirmSheet
        visible={confirming}
        title="Remove this reading?"
        message={`“${reading.title}” and every entry written about it will be removed from the diary. This cannot be undone.`}
        confirmLabel="Remove it"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          removeReading(reading.id);
          // the book page underneath no longer exists, so go all the way back to the shelf
          router.dismissTo('/');
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  glow: { top: -300, right: -220 },
  section: { marginTop: 32, marginBottom: 12 },
  removeRoomy: { alignSelf: 'flex-start' },
});
