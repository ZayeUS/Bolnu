import { router, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { onAuthStateChanged } from 'firebase/auth';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Danfe } from '@/components/mascot/danfe';
import { RiseIn } from '@/components/motion/rise-in';
import { AuthButton } from '@/components/ui/auth-button';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { Fonts, palette } from '@/constants/theme';
import { destinationForToken } from '@/lib/continue-account';
import { auth } from '@/lib/firebase';

const LOGO_WIDTH = 200;
const LOGO_HEIGHT = 246;

export default function WelcomeScreen() {
  const pathname = usePathname();
  const reduceMotion = useReduceMotion();

  useEffect(() => {
    if (pathname !== '/') return;

    let active = true;
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user || !active) return;
      void user.getIdToken().then(async (idToken) => {
        if (!active) return;
        try {
          const destination = await destinationForToken(idToken);
          if (!active) return;
          router.replace(destination);
        } catch {
          // The welcome screen stays available if the profile cannot be loaded.
        }
      });
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [pathname]);

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.hero}>
        <RiseIn distance={22}>
          <View style={styles.mascotWrap}>
            <View style={styles.groundShadow} />
            <Danfe
              mood="idle"
              width={LOGO_WIDTH}
              height={LOGO_HEIGHT}
              reduceMotion={reduceMotion}
              label="Danfe, the Bolnu mascot"
            />
          </View>
        </RiseIn>
        <RiseIn delay={80}>
          <Text style={styles.wordmark}>bolnu</Text>
          <Text style={styles.tagline}>Learn Nepali the fun way.</Text>
        </RiseIn>
      </View>

      <RiseIn delay={150} style={styles.actions}>
        <AuthButton label="GET STARTED" onPress={() => router.push('/sign-up')} />
        <AuthButton
          label="I ALREADY HAVE AN ACCOUNT"
          variant="secondary"
          onPress={() => router.push('/sign-in')}
        />
      </RiseIn>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  mascotWrap: {
    width: LOGO_WIDTH,
    height: LOGO_HEIGHT,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  groundShadow: {
    position: 'absolute',
    bottom: 2,
    width: 132,
    height: 14,
    borderRadius: 999,
    backgroundColor: 'rgba(30, 27, 75, 0.08)',
  },
  wordmark: {
    marginTop: 8,
    fontFamily: Fonts.rounded,
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: palette.danfe.crimson,
  },
  tagline: {
    marginTop: 8,
    fontFamily: Fonts.rounded,
    fontSize: 18,
    fontWeight: '500',
    color: '#AFAFAF',
  },
  actions: {
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
});
