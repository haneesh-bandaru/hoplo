import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {ScrollView, View} from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND } from '@/config/brand';
import { Courier, Van, Wordmark } from '@/components/art';
import { useBooking } from '@/components/booking-context';
import { Button, Field, Press } from '@/components/ui';
import { Text } from '@/components/text';
import { colors, radius } from '@/theme';

export default function Login() {
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [email, setEmail] = useState('demo@hoplo.test');
  const [password, setPassword] = useState('demo');
  const [signingIn, setSigningIn] = useState(false);
  const { orders } = useBooking();

  useEffect(() => {
    if (!signingIn) return;
    const timer = setTimeout(() => router.replace('/home'), 1500);
    return () => clearTimeout(timer);
  }, [signingIn]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.accent }}>
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', height: 40 }}>
            <Wordmark />
            <Text style={{ fontSize: 22, fontWeight: '800', color: colors.ink }}>{BRAND.name}</Text>
          </View>
          <Courier />
        </View>
        <View
          style={{
            flex: 1,
            gap: 16,
            padding: 24,
            paddingBottom: insets.bottom + 24,
            backgroundColor: colors.canvas,
            borderTopLeftRadius: radius.large,
            borderTopRightRadius: radius.large,
            borderCurve: 'continuous',
          }}>
          <Text style={{ fontSize: 30, fontWeight: '700', color: colors.ink }}>Welcome back</Text>
          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="off" />
          <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="off" textContentType="none" />
          <Text style={{ fontSize: 14, color: colors.muted }}>Prototype: sign-in is simulated. Nothing is sent or saved.</Text>
          <Button title="Log in" onPress={() => setSigningIn(true)} disabled={!email.trim() || !password || signingIn} />
          <Button title="Track a parcel as guest" tone="quiet" onPress={() => router.push(`/track/${orders[0].id}`)} disabled={signingIn} />
          <Press label="Sign in as a driver" onPress={() => router.replace('/driver')} disabled={signingIn} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 16, fontWeight: '700', textDecorationLine: 'underline' }}>I deliver for {BRAND.name}, sign in as a driver</Text>
          </Press>
          <Press label="Sign in as a seller" onPress={() => router.replace('/business')} disabled={signingIn} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 16, fontWeight: '700', textDecorationLine: 'underline' }}>I sell online, open {BRAND.businessName}</Text>
          </Press>
        </View>
      </ScrollView>
      {signingIn && (
        <Animated.View
          entering={FadeIn.duration(200)}
          style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center', gap: 14, backgroundColor: 'rgba(255,255,255,0.94)' }}>
          <Animated.View
            style={
              !reduced && {
                animationName: { from: { transform: [{ translateX: -10 }] }, to: { transform: [{ translateX: 10 }] } },
                animationDuration: '600ms',
                animationTimingFunction: 'ease-in-out',
                animationIterationCount: 'infinite',
                animationDirection: 'alternate',
              }
            }>
            <Van />
          </Animated.View>
          <Text style={{ fontSize: 17, fontWeight: '600', color: colors.ink }}>Signing you in…</Text>
        </Animated.View>
      )}
    </View>
  );
}
