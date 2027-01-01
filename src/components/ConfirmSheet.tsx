import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fill } from '@/theme';

import { PillButton } from './Button';
import { Card } from './Card';
import { Txt } from './Txt';

/** "Are you sure?" for anything that removes pages from the diary. */
export function ConfirmSheet({
  visible,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const insets = useSafeAreaInsets();
  // the dimmed backdrop covers the whole screen; the slip itself stays inside the safe area
  const safe = {
    paddingTop: insets.top + 24,
    paddingRight: insets.right + 24,
    paddingBottom: insets.bottom + 24,
    paddingLeft: insets.left + 24,
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
      navigationBarTranslucent>
      <View style={[styles.center, safe]}>
        <Pressable style={styles.backdrop} onPress={onCancel} accessibilityLabel="Cancel" />
        <Card tone="raised" round={30} style={styles.slip}>
          <Txt variant="title">{title}</Txt>
          <Txt variant="body" color={colors.textDim}>
            {message}
          </Txt>
          <View style={styles.actions}>
            <PillButton label="Keep it" tone="white" onPress={onCancel} style={styles.action} />
            <PillButton
              label={confirmLabel}
              tone="danger"
              onPress={onConfirm}
              style={styles.action}
              testID="confirm"
            />
          </View>
        </Card>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  backdrop: { ...fill, backgroundColor: 'rgba(0,0,0,0.72)' },
  slip: { width: '100%', maxWidth: 380, padding: 22, gap: 10 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  action: { flex: 1, paddingHorizontal: 12 },
});
