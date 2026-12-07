import { router } from 'expo-router';
import { useEffect } from 'react';
import {Pressable, View} from 'react-native';
import Animated, { FadeInUp, useReducedMotion } from 'react-native-reanimated';

import { BRAND } from '@/config/brand';
import { Scooter } from '@/components/art';
import { Text } from '@/components/text';
import { colors, EASE_OUT } from '@/theme';

const DASH = 56;
const ROAD_HEIGHT = 340;

export default function Splash() {
  const reduced = useReducedMotion();

  useEffect(() => {
    const timer = setTimeout(() => router.replace('/login'), 2800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${BRAND.name}. Skip intro`}
      onPress={() => router.replace('/login')}
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 36, backgroundColor: colors.canvas }}>
      <View style={{ width: 120, height: ROAD_HEIGHT, overflow: 'hidden', borderRadius: 60, backgroundColor: colors.road, alignItems: 'center' }}>
        <Animated.View
          style={[
            { position: 'absolute', top: -DASH, gap: DASH / 2 },
            !reduced && {
              animationName: { from: { transform: [{ translateY: 0 }] }, to: { transform: [{ translateY: DASH }] } },
              animationDuration: '450ms',
              animationTimingFunction: 'linear',
              animationIterationCount: 'infinite',
            },
          ]}>
          {Array.from({ length: 9 }, (_, i) => (
            <View key={i} style={{ width: 6, height: DASH / 2, borderRadius: 3, backgroundColor: '#FFFFFF' }} />
          ))}
        </Animated.View>
        <Animated.View
          style={[
            { position: 'absolute', top: 120 },
            !reduced && {
              animationName: { from: { transform: [{ translateX: -14 }, { rotate: '-4deg' }] }, to: { transform: [{ translateX: 14 }, { rotate: '4deg' }] } },
              animationDuration: '1100ms',
              animationTimingFunction: 'ease-in-out',
              animationIterationCount: 'infinite',
              animationDirection: 'alternate',
            },
          ]}>
          <Scooter size={104} />
        </Animated.View>
      </View>
      <Animated.View entering={reduced ? undefined : FadeInUp.duration(280).delay(250).easing(EASE_OUT)} style={{ alignItems: 'center', gap: 8 }}>
        <Text style={{ fontSize: 40, fontWeight: '800', letterSpacing: -0.5, color: colors.ink }}>{BRAND.name}</Text>
        <Text style={{ fontSize: 17, color: colors.muted }}>Say what you’re sending. We’ll carry it.</Text>
      </Animated.View>
    </Pressable>
  );
}
