import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { sendPasswordResetEmail } from 'firebase/auth';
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
import { authErrorMessage } from '@/lib/auth-errors';
import { auth } from '@/lib/firebase';

const FIELD_COLOR = '#F7F7F7';
const MUTED = '#AFAFAF';
const LABEL = '#4B4B4B';

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

export default function ForgotPasswordScreen() {
  const params = useLocalSearchParams<{ email?: string | string[] }>();
  const [email, setEmail] = useState(firstParam(params.email));
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const canSubmit = email.trim().length > 0 && !submitting;

  async function sendReset() {
    if (!canSubmit) return;
    setErrorMessage(null);
    setSubmitting(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSent(true);
    } catch (error) {
      const code = typeof error === 'object' && error && 'code' in error ? String(error.code) : '';
      if (code === 'auth/user-not-found') {
        setSent(true);
        return;
      }
      setErrorMessage(authErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            onPressIn={() => touch('tap')}
            style={styles.backButton}>
            <SymbolView
              name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
              size={22}
              tintColor={MUTED}
              weight="semibold"
            />
          </Pressable>
          <Text style={styles.title}>Reset password</Text>
        </View>

        {sent ? (
          <RiseIn style={styles.body} delay={40}>
            <Text style={styles.heading}>Check your email</Text>
            <Text style={styles.copy}>
              If an account exists for {email.trim()}, a link to choose a new password is on its way.
            </Text>
            <AuthButton label="BACK TO SIGN IN" onPress={() => router.replace('/sign-in')} style={styles.button} />
          </RiseIn>
        ) : (
          <RiseIn style={styles.body} delay={40}>
            <Text style={styles.heading}>Forgot your password?</Text>
            <Text style={styles.copy}>Enter your email and we’ll send a link to set a new one.</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              keyboardType="email-address"
              placeholder="Email"
              placeholderTextColor={MUTED}
              style={styles.input}
              textContentType="username"
            />
            <AuthButton
              label="SEND RESET LINK"
              disabled={!canSubmit}
              onPress={() => {
                void sendReset();
              }}
              style={styles.button}
            />
            {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
          </RiseIn>
        )}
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
  header: {
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButton: {
    position: 'absolute',
    left: 8,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: Fonts.rounded,
    fontSize: 18,
    fontWeight: '700',
    color: LABEL,
  },
  body: {
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  heading: {
    fontFamily: Fonts.rounded,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800',
    color: palette.ink,
  },
  copy: {
    marginTop: 8,
    fontFamily: Fonts.rounded,
    fontSize: 16,
    lineHeight: 22,
    color: '#6E6A92',
  },
  input: {
    height: 56,
    marginTop: 28,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: FIELD_COLOR,
    fontFamily: Fonts.rounded,
    fontSize: 16,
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
});
