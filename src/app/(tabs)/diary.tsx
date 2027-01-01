import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Glow, Screen } from '@/components/Backdrop';
import { EntryCard } from '@/components/EntryCard';
import { Mascot } from '@/components/Mascot';
import { Page } from '@/components/Page';
import { Pill } from '@/components/Pill';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SpeechBubble } from '@/components/SpeechBubble';
import { Txt } from '@/components/Txt';
import { relativeDay, stampDate } from '@/domain/dates';
import { groupByDay } from '@/domain/stats';
import { useLibrary } from '@/store/library';
import { useToday } from '@/store/useToday';
import { colors, covers } from '@/theme';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default function DiaryScreen() {
  const router = useRouter();
  const readings = useLibrary((state) => state.readings);
  const sessions = useLibrary((state) => state.sessions);
  const today = useToday();

  const days = useMemo(() => groupByDay(sessions), [sessions]);
  const byId = useMemo(() => new Map(readings.map((r) => [r.id, r])), [readings]);
  const empty = sessions.length === 0;

  return (
    <Screen>
      <Glow size={520} strength={0.28} style={styles.glow} />
      <ScreenHeader
        large
        left={
          <Txt variant="label" color={colors.textDim}>
            The diary
          </Txt>
        }
        title={empty ? 'Blank pages,' : plural(sessions.length, 'entry', 'entries')}
        subtitle={empty ? 'for now.' : `over ${plural(days.length, 'day', 'days')}.`}
        accessory={!empty && <Mascot pose="write" height={92} />}
      />
      <Page bottomSpace={40}>
        {empty ? (
          <View style={styles.empty}>
            <Glow size={360} strength={0.45} style={styles.emptyGlow} />
            <SpeechBubble tilt={-6} style={styles.emptyBubble}>
              I will write it all down.
            </SpeechBubble>
            <Mascot pose="write" height={210} float />
            <Txt variant="body" color={colors.textDim} style={styles.emptyText}>
              Every time you log a reading session it is written here, newest first: what you read,
              how far you got, and anything you wanted to remember.
            </Txt>
          </View>
        ) : (
          days.map((group) => (
            <View key={group.day} style={styles.day}>
              <View style={styles.dayHead}>
                <Txt variant="heading">{relativeDay(group.day, today)}</Txt>
                {/* older days are already named by their date, so it is not repeated */}
                <Txt variant="small" color={colors.textFaint} style={styles.dayDate}>
                  {/\d/.test(relativeDay(group.day, today)) ? '' : stampDate(group.day)}
                </Txt>
                {group.pages > 0 && <Pill label={`${group.pages} pp`} tone="dark" />}
              </View>
              <View style={styles.entries}>
                {group.sessions.map((session) => {
                  const reading = byId.get(session.readingId);
                  return (
                    <EntryCard
                      key={session.id}
                      session={session}
                      title={reading?.title ?? 'A reading no longer on the shelf'}
                      swatch={reading ? covers[reading.cover].base : colors.textFaint}
                      onPress={reading ? () => router.push(`/reading/${reading.id}`) : undefined}
                    />
                  );
                })}
              </View>
            </View>
          ))
        )}
      </Page>
    </Screen>
  );
}

const styles = StyleSheet.create({
  glow: { top: -320, left: -260 },
  day: { marginBottom: 24 },
  dayHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  dayDate: { flex: 1 },
  entries: { gap: 10 },
  empty: { alignItems: 'center', paddingTop: 12 },
  emptyGlow: { top: 10, alignSelf: 'center' },
  emptyBubble: { alignSelf: 'center', marginRight: 120, marginBottom: -4, zIndex: 1 },
  emptyText: { textAlign: 'center', marginTop: 18, maxWidth: 330 },
});
