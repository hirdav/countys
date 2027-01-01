import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

import { Glow, Screen } from './Backdrop';
import { PillButton } from './Button';
import { Mascot } from './Mascot';
import { Txt } from './Txt';

/** Shown when a link points at a reading that is no longer in the diary, or at nothing at all. */
export function MissingReading({
  title = 'Nothing here any more.',
  text = 'That reading is not in the diary.',
}: {
  title?: string;
  text?: string;
}) {
  const router = useRouter();
  return (
    <Screen>
      <Glow size={460} strength={0.35} style={styles.glow} />
      <View style={styles.page}>
        <Mascot pose="sleep" height={120} />
        <Txt variant="title" style={styles.title}>
          {title}
        </Txt>
        <Txt variant="body" color={colors.textDim} style={styles.text}>
          {text}
        </Txt>
        <PillButton label="Back to the shelf" onPress={() => router.replace('/')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  glow: { alignSelf: 'center', top: '22%' },
  title: { marginTop: 18, textAlign: 'center' },
  text: { marginTop: 6, marginBottom: 22, textAlign: 'center' },
});
