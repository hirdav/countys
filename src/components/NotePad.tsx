import { StyleSheet, TextInput, View } from 'react-native';

import { colors, fill, fonts, LINE } from '@/theme';

import { Grain } from './Surface';

const LINE_HEIGHT = 32;
const ROWS = 4;

/** Ruled notebook paper to write a few lines on, with the red margin down the left. */
export function NotePad({
  value,
  onChangeText,
  placeholder,
  testID,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  testID?: string;
}) {
  return (
    <View style={styles.pad}>
      <Grain />
      <View style={styles.rules}>
        {Array.from({ length: ROWS }, (_, i) => (
          <View key={i} style={styles.rule} />
        ))}
      </View>
      <View style={styles.margin} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.inkFaint}
        multiline
        maxLength={600}
        textAlignVertical="top"
        accessibilityLabel="Diary note"
        testID={testID}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  pad: {
    minHeight: LINE_HEIGHT * ROWS + 14,
    borderWidth: LINE,
    borderColor: colors.ink,
    borderRadius: 6,
    backgroundColor: '#FBF6E9',
    overflow: 'hidden',
  },
  rules: { ...fill, paddingTop: 8, pointerEvents: 'none' },
  rule: { height: LINE_HEIGHT, borderBottomWidth: 1, borderColor: colors.paperLine },
  margin: {
    position: 'absolute',
    left: 34,
    top: 0,
    bottom: 0,
    width: 1.5,
    backgroundColor: colors.red,
    opacity: 0.55,
  },
  input: {
    flex: 1,
    minHeight: LINE_HEIGHT * ROWS,
    paddingLeft: 46,
    paddingRight: 12,
    paddingTop: 10,
    paddingBottom: 6,
    fontFamily: fonts.hand,
    fontSize: 23,
    lineHeight: LINE_HEIGHT,
    color: colors.ink,
    outlineWidth: 0,
  },
});
