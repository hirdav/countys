import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { KeyboardAvoidingView, StyleSheet } from 'react-native';

import { ConfirmSheet } from '@/components/ConfirmSheet';
import { DiaryCover } from '@/components/DiaryCover';
import { InkButton, RoundButton } from '@/components/InkButton';
import { MissingReading } from '@/components/MissingReading';
import { Page } from '@/components/Page';
import { ReadingForm } from '@/components/ReadingForm';
import { SectionLabel } from '@/components/SectionLabel';
import { useLibrary, useReading } from '@/store/library';
import { colors, covers } from '@/theme';

export default function EditReadingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const reading = useReading(id);
  const updateReading = useLibrary((state) => state.updateReading);
  const removeReading = useLibrary((state) => state.removeReading);
  const [confirming, setConfirming] = useState(false);

  if (!reading) return <MissingReading />;

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <StatusBar style={covers[reading.cover].lightStatusBar ? 'light' : 'dark'} />
      <DiaryCover
        cover={reading.cover}
        eyebrow="Edit"
        title={reading.title}
        titleStyle="print"
        left={<RoundButton icon="close" onPress={close} accessibilityLabel="Close without saving" />}
      />
      <Page bottomSpace={48} toScreenEdge>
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

        <SectionLabel>Done with it for good?</SectionLabel>
        <InkButton
          label="Remove from the diary"
          icon="trash"
          color={colors.paper}
          onPress={() => setConfirming(true)}
          testID="remove-reading"
        />
      </Page>

      <ConfirmSheet
        visible={confirming}
        title="Remove this reading?"
        message={`“${reading.title}” and every entry written about it will be torn out of the diary. This cannot be undone.`}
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
  screen: { flex: 1, backgroundColor: colors.paper },
});
