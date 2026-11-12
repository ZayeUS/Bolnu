import { StatusBar } from 'expo-status-bar';
import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { LearningHub } from '@/components/hub/learning-hub';
import { palette } from '@/constants/theme';
import { fetchReminder } from '@/lib/reminders';
import { fetchPath } from '@/lib/path';
import { fetchProfile } from '@/lib/sync-user';
import { auth } from '@/lib/firebase';
import type { LearningPath } from '@/types/path';

export default function DashboardScreen() {
  const [path, setPath] = useState<LearningPath | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.replace('/');
        return;
      }

      void user.getIdToken().then(async (idToken) => {
        const profile = await fetchProfile(idToken).catch(() => null);
        if (!profile?.display_name) {
          router.replace('/onboarding');
          return;
        }
        const pathPromise = fetchPath(idToken).catch(() => null);
        const reminder = await fetchReminder(idToken).catch(() => null);
        if (!reminder) {
          router.replace('/reminders');
          return;
        }
        setPath(await pathPromise);
        setReady(true);
      });
    });

    return unsubscribe;
  }, []);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar style="dark" />
      {ready ? <LearningHub initialPath={path} /> : (
        <View style={styles.loading}>
          <ActivityIndicator color={palette.danfe.crimson} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.canvas,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
