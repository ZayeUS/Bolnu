import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthButton } from '@/components/ui/auth-button';
import { RiseIn } from '@/components/motion/rise-in';
import { Fonts, palette } from '@/constants/theme';
import { auth } from '@/lib/firebase';
import {
  clearDailyReminders,
  enableDailyReminder,
  readExpoPushToken,
  saveReminder,
  scheduleDailyReminders,
} from '@/lib/reminders';

export default function RemindersScreen() {
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function choose(enabled: boolean) {
    if (submitting) return;
    const user = auth.currentUser;
    if (!user) {
      router.replace('/sign-in');
      return;
    }

    setErrorMessage(null);
    const permissionRequest = enabled ? enableDailyReminder() : null;
    setSubmitting(true);
    try {
      const permission = permissionRequest ? await permissionRequest : null;
      const granted = permission?.granted ?? false;
      if (enabled && permission?.needsSettings) {
        await Linking.openSettings();
      }
      const idToken = await user.getIdToken();
      const pushToken = enabled && granted ? await readExpoPushToken() : null;
      await saveReminder(idToken, enabled, pushToken);
      if (enabled && granted) await scheduleDailyReminders();
      else await clearDailyReminders();
      router.replace('/dashboard');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not save your reminder.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.content}>
        <RiseIn>
          <Text style={styles.step}>2 of 2</Text>
        </RiseIn>
        <RiseIn style={styles.hero} delay={50}>
          <View style={styles.tile}>
            <Image
              source={require('@/assets/images/danfe/standing.png')}
              style={styles.mascot}
              contentFit="contain"
              accessibilityLabel="Danfe"
            />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>1</Text>
            </View>
          </View>
          <Text style={styles.title}>Stay on track</Text>
          <Text style={styles.subtitle}>
            Get a reminder to come practice Nepali. You can turn this off later.
          </Text>
        </RiseIn>
        <RiseIn delay={120} style={styles.actions}>
          {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
          <AuthButton
            label="REMIND ME"
            disabled={submitting}
            onPress={() => {
              void choose(true);
            }}
          />
          <AuthButton
            label="MAYBE LATER"
            variant="secondary"
            disabled={submitting}
            onPress={() => {
              void choose(false);
            }}
          />
        </RiseIn>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 12,
  },
  step: {
    fontFamily: Fonts.rounded,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: palette.danfe.crimson,
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tile: {
    width: 168,
    height: 168,
    borderRadius: 40,
    backgroundColor: '#FFF6E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascot: {
    width: 108,
    height: 132,
  },
  badge: {
    position: 'absolute',
    top: 18,
    right: 18,
    minWidth: 28,
    height: 28,
    paddingHorizontal: 7,
    borderRadius: 14,
    backgroundColor: palette.danfe.crimson,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontFamily: Fonts.rounded,
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  title: {
    marginTop: 28,
    fontFamily: Fonts.rounded,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800',
    color: palette.ink,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 8,
    maxWidth: 300,
    fontFamily: Fonts.rounded,
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
    color: '#6E6A92',
  },
  actions: {
    gap: 12,
  },
  error: {
    textAlign: 'center',
    fontFamily: Fonts.rounded,
    fontSize: 14,
    color: palette.coral,
  },
});
