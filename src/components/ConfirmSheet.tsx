import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { colors, fill } from '@/theme';

import { InkButton } from './InkButton';
import { Sheet } from './Sheet';
import { Txt } from './Txt';

/** "Are you sure?" as a slip of paper, for anything that tears pages out of the diary. */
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
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
      navigationBarTranslucent>
      <View style={styles.center}>
        <Pressable style={styles.backdrop} onPress={onCancel} accessibilityLabel="Cancel" />
        <Sheet grain offset={6} style={styles.slip} contentStyle={styles.body}>
          <Txt variant="title">{title}</Txt>
          <Txt variant="body" color={colors.inkSoft}>
            {message}
          </Txt>
          <View style={styles.actions}>
            <InkButton label="Keep it" color={colors.paper} onPress={onCancel} style={styles.action} />
            <InkButton
              label={confirmLabel}
              color={colors.red}
              onPress={onConfirm}
              style={styles.action}
              testID="confirm"
            />
          </View>
        </Sheet>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  backdrop: { ...fill, backgroundColor: 'rgba(28,26,23,0.55)' },
  slip: { width: '100%', maxWidth: 380, transform: [{ rotate: '-1deg' }] },
  body: { padding: 18, gap: 10 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  action: { flex: 1 },
});
