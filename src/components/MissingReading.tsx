import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { colors } from '@/theme';

import { Glow, Screen } from './Backdrop';
import { PillButton } from './Button';
import { Mascot } from './Mascot';
import { Txt } from './Txt';

/** Shown when a link points at a reading that is no longer in the diary. */
export function MissingReading() {
  const router = useRouter();
  return (
    <Screen style={styles.page}>
      <Glow size={460} strength={0.35} style={styles.glow} />
      <Mascot pose="sleep" height={120} />
      <Txt variant="title" style={styles.title}>
        Nothing here any more.
      </Txt>
      <Txt variant="body" color={colors.textDim} style={styles.text}>
        That reading is not in the diary.
      </Txt>
      <PillButton label="Back to the shelf" onPress={() => router.replace('/')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  glow: { alignSelf: 'center', top: '22%' },
  title: { marginTop: 18, textAlign: 'center' },
  text: { marginTop: 6, marginBottom: 22, textAlign: 'center' },
});
