import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { signOut, updateProfile } from 'firebase/auth';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthButton } from '@/components/ui/auth-button';
import { RiseIn } from '@/components/motion/rise-in';
import { touch } from '@/lib/touch';
import { Fonts, palette } from '@/constants/theme';
import { auth } from '@/lib/firebase';
import { saveProfile } from '@/lib/sync-user';

const FIELD_COLOR = '#F7F7F7';
const MUTED = '#AFAFAF';

export default function OnboardingScreen() {
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const trimmed = name.replace(/\s+/g, ' ').trim();
  const canSubmit = trimmed.length > 0 && trimmed.length <= 40 && !submitting;

  async function saveName() {
    if (!canSubmit) return;
    const user = auth.currentUser;
    if (!user) {
      router.replace('/sign-in');
      return;
    }

    setErrorMessage(null);
    setSubmitting(true);
    try {
      const idToken = await user.getIdToken();
      await saveProfile(idToken, trimmed);
      try {
        await updateProfile(user, { displayName: trimmed });
      } catch {
        // The database profile is already saved under the Firebase user id.
      }
      router.replace('/reminders');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not save your name.');
    } finally {
      setSubmitting(false);
    }
  }

  async function leave() {
    await signOut(auth);
    router.replace('/');
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.content}>
          <RiseIn>
            <Text style={styles.kicker}>1 of 2</Text>
            <Text style={styles.title}>What should we call you?</Text>
            <Text style={styles.subtitle}>This is the name on your Bolnu dashboard.</Text>
          </RiseIn>
          <RiseIn delay={90}>
            <TextInput
              value={name}
              onChangeText={setName}
              autoFocus
              autoCorrect
              maxLength={40}
              placeholder="Your name"
              placeholderTextColor={MUTED}
              style={styles.input}
              textContentType="givenName"
              autoComplete="name"
              returnKeyType="done"
              onSubmitEditing={() => {
                void saveName();
              }}
            />
          </RiseIn>
          <RiseIn delay={160}>
            <AuthButton
              label="CONTINUE"
              disabled={!canSubmit}
              onPress={() => {
                void saveName();
              }}
              style={styles.button}
            />
            {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
          </RiseIn>
          <RiseIn delay={220} style={styles.footer}>
            <Pressable
              accessibilityRole="button"
              onPress={() => void leave()}
              onPressIn={() => touch('tap')}
              style={styles.signOut}>
              <Text style={styles.signOutLabel}>SIGN OUT</Text>
            </Pressable>
          </RiseIn>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  flex: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 36,
  },
  kicker: {
    fontFamily: Fonts.rounded,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: palette.danfe.crimson,
  },
  title: {
    marginTop: 8,
    fontFamily: Fonts.rounded,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800',
    color: palette.ink,
  },
  subtitle: {
    marginTop: 8,
    fontFamily: Fonts.rounded,
    fontSize: 16,
    lineHeight: 22,
    color: '#6E6A92',
  },
  input: {
    height: 60,
    marginTop: 28,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: FIELD_COLOR,
    fontFamily: Fonts.rounded,
    fontSize: 18,
    color: palette.ink,
  },
  button: {
    marginTop: 16,
  },
  error: {
    marginTop: 12,
    textAlign: 'center',
    fontFamily: Fonts.rounded,
    fontSize: 14,
    color: palette.coral,
  },
  footer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 12,
  },
  signOut: {
    alignSelf: 'center',
    padding: 8,
  },
  signOutLabel: {
    fontFamily: Fonts.rounded,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: MUTED,
  },
});
