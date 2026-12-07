import { Easing } from 'react-native-reanimated';

export const colors = {
  ink: '#1C1C1C',
  muted: '#6B6F73',
  line: '#E4E6E8',
  grey: '#F2F3F4',
  surface: '#FFFFFF',
  canvas: '#FFFFFF',
  accent: '#FFC72C',
  accentSoft: '#FFF3C4',
  accentInk: '#7A5600',
  green: '#2E7D4F',
  red: '#B3261E',
  road: '#ECEDEF',
};

export const fonts = {
  regular: 'Karla_400Regular',
  medium: 'Karla_500Medium',
  semibold: 'Karla_600SemiBold',
  bold: 'Karla_700Bold',
  heavy: 'Karla_800ExtraBold',
};

export const radius = { small: 12, medium: 18, large: 26 };
export const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
