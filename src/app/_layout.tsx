import {
  Karla_400Regular, Karla_500Medium, Karla_600SemiBold, Karla_700Bold, Karla_800ExtraBold, useFonts,
} from '@expo-google-fonts/karla';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';

import { BookingProvider } from '@/components/booking-context';
import { DriverProvider } from '@/components/driver-context';
import { SuccessHUD } from '@/components/motion';
import { colors, fonts } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({ Karla_400Regular, Karla_500Medium, Karla_600SemiBold, Karla_700Bold, Karla_800ExtraBold });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <BookingProvider>
      <DriverProvider>
      <StatusBar style="dark" />
      <View style={{ flex: 1 }}>
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerTintColor: colors.ink,
          headerTitleStyle: { fontFamily: fonts.bold, fontSize: 17 },
          headerStyle: { backgroundColor: colors.canvas },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.canvas },
        }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="home" options={{ title: 'Home', headerShown: false, animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="assistant" options={{ title: 'Send with AI' }} />
        <Stack.Screen name="booking" options={{ title: 'Review delivery' }} />
        <Stack.Screen name="package/[id]" />
        <Stack.Screen name="track/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="chat" options={{ headerShown: false }} />
        <Stack.Screen name="driver/index" options={{ title: 'Driver', headerShown: false, animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="driver/job" options={{ headerShown: false }} />
        <Stack.Screen name="driver/earnings" options={{ title: 'Earnings' }} />
        <Stack.Screen name="driver/stop/[id]" options={{ title: 'Drop' }} />
        <Stack.Screen name="business/index" options={{ title: 'Dashboard', headerShown: false, animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="business/bulk" options={{ title: 'Bulk upload' }} />
      </Stack>
      <SuccessHUD />
      </View>
      </DriverProvider>
    </BookingProvider>
  );
}
