import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors, fonts, LINE } from '@/theme';

import { Txt } from './Txt';

export interface FieldProps extends TextInputProps {
  label: string;
  hint?: string;
  error?: string;
}

/** A form line: typewritten label, and a rule to write on in your own hand. */
export function Field({ label, hint, error, style, ...input }: FieldProps) {
  return (
    <View style={styles.field}>
      <Txt variant="label" color={colors.inkSoft}>
        {label}
      </Txt>
      <TextInput
        placeholderTextColor={colors.inkFaint}
        accessibilityLabel={label}
        {...input}
        style={[styles.input, error != null && styles.inputError, style]}
      />
      {(error ?? hint) != null && (
        <Txt variant="small" color={error != null ? colors.stamp : colors.inkFaint} style={styles.hint}>
          {error ?? hint}
        </Txt>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1 },
  input: {
    fontFamily: fonts.handBold,
    fontSize: 26,
    color: colors.ink,
    height: 46,
    paddingVertical: 0,
    paddingHorizontal: 2,
    borderBottomWidth: LINE,
    borderColor: colors.ink,
    // the rule under the text is the focus cue; no browser focus box on the web build
    outlineWidth: 0,
  },
  inputError: { borderColor: colors.stamp },
  hint: { marginTop: 5 },
});
