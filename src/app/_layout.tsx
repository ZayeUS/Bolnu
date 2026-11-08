import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import '@/global.css';
import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { ReminderSync } from '@/components/reminder-sync';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { startFirebase } from '@/lib/firebase';
import { loadHapticsPreference } from '@/lib/touch';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    void startFirebase();
    void loadHapticsPreference();
  }, []);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <ReminderSync />
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="sign-up" />
        <Stack.Screen name="sign-in" />
        <Stack.Screen name="forgot-password" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="reminders" />
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="parents" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="terms" />
        <Stack.Screen name="privacy" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </ThemeProvider>
  );
}
