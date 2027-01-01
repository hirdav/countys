import { StyleSheet, TextInput } from 'react-native';

import { colors, fonts, radius } from '@/theme';

/** A few lines to write about the sitting: a thought, a highlight, a line worth keeping. */
export function NotePad({
  value,
  onChangeText,
  placeholder,
  minHeight = 128,
  testID,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  /** Room to write in before the pad starts to grow. */
  minHeight?: number;
  testID?: string;
}) {
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.textFaint}
      selectionColor={colors.orange}
      keyboardAppearance="dark"
      multiline
      maxLength={600}
      textAlignVertical="top"
      accessibilityLabel="Diary note"
      testID={testID}
      style={[styles.input, { minHeight }]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    backgroundColor: 'rgba(255,255,255,0.04)',
    fontFamily: fonts.italic,
    fontSize: 16.5,
    lineHeight: 24,
    color: colors.text,
    outlineWidth: 0,
  },
});
