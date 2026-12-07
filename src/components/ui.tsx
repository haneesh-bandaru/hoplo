import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useState, type ReactNode } from 'react';
import { Pressable, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import Animated, { FadeIn, LayoutAnimationConfig, LinearTransition } from 'react-native-reanimated';

import { Text } from '@/components/text';
import { colors, EASE_OUT, fonts, radius } from '@/theme';

export type IconName = SymbolViewProps['name'];

export const icons = {
  box: { ios: 'shippingbox', android: 'package_2', web: 'package_2' },
  sparkles: { ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' },
  send: { ios: 'paperplane', android: 'send', web: 'send' },
  truck: { ios: 'box.truck', android: 'local_shipping', web: 'local_shipping' },
  map: { ios: 'map', android: 'map', web: 'map' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  chevron: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  back: { ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' },
  share: { ios: 'square.and.arrow.up', android: 'ios_share', web: 'ios_share' },
  chat: { ios: 'bubble.left.and.bubble.right.fill', android: 'forum', web: 'forum' },
  up: { ios: 'arrow.up', android: 'arrow_upward', web: 'arrow_upward' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  swap: { ios: 'arrow.left.arrow.right', android: 'swap_horiz', web: 'swap_horiz' },
  pin: { ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' },
  camera: { ios: 'camera', android: 'photo_camera', web: 'photo_camera' },
  directions: { ios: 'arrow.triangle.turn.up.right.diamond', android: 'directions', web: 'directions' },
  chart: { ios: 'chart.bar', android: 'bar_chart', web: 'bar_chart' },
} satisfies Record<string, IconName>;

export function Icon({ name, size = 20, color = colors.ink }: { name: IconName; size?: number; color?: string }) {
  return <SymbolView name={name} size={size} tintColor={color} />;
}

export function Press({
  children, onPress, style, disabled, label, selected,
}: {
  children: ReactNode; onPress: () => void; style?: ViewStyle; disabled?: boolean; label?: string; selected?: boolean;
}) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      pressRetentionOffset={16}
      style={style?.flex ? { flex: style.flex } : undefined}>
      <Animated.View
        style={[
          { borderCurve: 'continuous', transform: [{ scale: pressed ? 0.97 : 1 }] },
          { transitionProperty: 'transform', transitionDuration: 120 },
          style,
        ]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

export function Button({
  title, onPress, disabled, tone = 'primary',
}: { title: string; onPress: () => void; disabled?: boolean; tone?: 'primary' | 'quiet' }) {
  const primary = tone === 'primary';
  return (
    <Press
      onPress={onPress}
      disabled={disabled}
      style={{
        minHeight: 54,
        paddingHorizontal: 20,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius.medium,
        backgroundColor: primary ? colors.ink : colors.surface,
        borderWidth: primary ? 0 : 1,
        borderColor: colors.line,
        opacity: disabled ? 0.35 : 1,
      }}>
      <Text style={{ fontSize: 17, fontWeight: '700', color: primary ? '#FFFFFF' : colors.ink }}>{title}</Text>
    </Press>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 14, fontWeight: '600', color: colors.muted }}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        style={{
          minHeight: 52,
          paddingHorizontal: 16,
          fontSize: 17,
          fontFamily: fonts.regular,
          color: colors.ink,
          backgroundColor: colors.grey,
          borderRadius: radius.small,
          borderCurve: 'continuous',
        }}
        {...props}
      />
    </View>
  );
}

export function Chip({ title, onPress, selected }: { title: string; onPress: () => void; selected?: boolean }) {
  return (
    <Press
      onPress={onPress}
      selected={selected}
      style={{
        minHeight: 44,
        paddingHorizontal: 16,
        justifyContent: 'center',
        borderRadius: 22,
        borderWidth: 1,
        borderColor: selected ? colors.ink : colors.line,
        backgroundColor: selected ? colors.accent : colors.surface,
      }}>
      <Text style={{ fontSize: 15, fontWeight: selected ? '700' : '400' }}>{title}</Text>
    </Press>
  );
}

const PILL_LAYOUT = LinearTransition.duration(260).easing(EASE_OUT);
const PILL_LABEL_IN = FadeIn.duration(220).easing(EASE_OUT);

/** When the status changes, the pill eases to its new width and colour and the new label fades in. Still on first show. */
export function StatusPill({ delivered, label }: { delivered: boolean; label: string }) {
  return (
    <Animated.View
      layout={PILL_LAYOUT}
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 14,
        backgroundColor: delivered ? colors.grey : colors.accent,
        transitionProperty: 'backgroundColor',
        transitionDuration: 260,
      }}>
      <LayoutAnimationConfig skipEntering>
        <Animated.View key={label} entering={PILL_LABEL_IN}>
          <Text style={{ fontSize: 14, fontWeight: '600' }}>{label}</Text>
        </Animated.View>
      </LayoutAnimationConfig>
    </Animated.View>
  );
}

export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const initials = name.split(' ').map((part) => part[0]).join('').slice(0, 2);
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.ink }}>
      <Text style={{ fontSize: size * 0.38, fontWeight: '700', color: colors.accent }}>{initials}</Text>
    </View>
  );
}

export const card: ViewStyle = {
  backgroundColor: colors.surface,
  borderRadius: radius.large,
  borderCurve: 'continuous',
  padding: 20,
  gap: 14,
  borderWidth: 1,
  borderColor: colors.line,
};
