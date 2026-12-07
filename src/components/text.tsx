import { StyleSheet, Text as RNText, type TextProps } from 'react-native';

import { colors, fonts } from '@/theme';

const FAMILY: Record<string, string> = {
  '400': fonts.regular, normal: fonts.regular,
  '500': fonts.medium,
  '600': fonts.semibold,
  '700': fonts.bold, bold: fonts.bold,
  '800': fonts.heavy, '900': fonts.heavy,
};

/** React Native Text in Karla: picks the font file that matches fontWeight. */
export function Text({ style, ...props }: TextProps) {
  const { fontWeight, ...rest } = StyleSheet.flatten(style) ?? {};
  return <RNText {...props} style={[{ color: colors.ink, fontFamily: FAMILY[String(fontWeight ?? '400')] ?? fonts.regular }, rest]} />;
}
