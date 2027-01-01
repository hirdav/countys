import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { colors } from '@/theme';

import { InkButton } from './InkButton';
import { Paper } from './Surface';
import { Txt } from './Txt';

/** Shown when a link points at a reading that is no longer in the diary. */
export function MissingReading() {
  const router = useRouter();
  return (
    <Paper style={styles.page}>
      <Txt variant="title">This page was torn out.</Txt>
      <Txt variant="body" color={colors.inkSoft} style={styles.text}>
        That reading is not in the diary any more.
      </Txt>
      <InkButton label="Back to the shelf" onPress={() => router.replace('/')} />
    </Paper>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'flex-start', justifyContent: 'center', padding: 28, gap: 8 },
  text: { marginBottom: 12 },
});
