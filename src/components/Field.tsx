import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors, fonts, radius } from '@/theme';

import { Txt } from './Txt';

export interface FieldProps extends TextInputProps {
  label: string;
  hint?: string;
  error?: string;
}

/** A form line: a quiet label over a pill you type into. */
export function Field({ label, hint, error, style, ...input }: FieldProps) {
  return (
    <View style={styles.field}>
      <Txt variant="label" color={colors.textDim} style={styles.label}>
        {label}
      </Txt>
      <TextInput
        placeholderTextColor={colors.textFaint}
        selectionColor={colors.orange}
        keyboardAppearance="dark"
        accessibilityLabel={label}
        {...input}
        style={[styles.input, error != null && styles.inputError, style]}
      />
      {(error ?? hint) != null && (
        <Txt variant="small" color={error != null ? colors.danger : colors.textFaint} style={styles.hint}>
          {error ?? hint}
        </Txt>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 7 },
  label: { marginLeft: 6 },
  input: {
    height: 54,
    paddingHorizontal: 20,
    paddingVertical: 0,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.outline,
    backgroundColor: 'rgba(255,255,255,0.04)',
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.text,
    outlineWidth: 0,
  },
  inputError: { borderColor: colors.danger },
  hint: { marginLeft: 6 },
});
