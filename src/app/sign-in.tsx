import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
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
import { destinationForToken } from '@/lib/continue-account';
import { auth } from '@/lib/firebase';

const FIELD_COLOR = '#F7F7F7';
const MUTED = '#AFAFAF';
const LABEL = '#4B4B4B';

export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [hidden, setHidden] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const canSubmit = email.trim().length > 0 && password.length > 0 && !submitting;

  async function signIn() {
    setErrorMessage(null);
    setSubmitting(true);
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const idToken = await credential.user.getIdToken();
      router.replace(await destinationForToken(idToken));
    } catch (error) {
      setErrorMessage(authErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
          bounces={false}>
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
            <Text style={styles.title}>Enter your details</Text>
          </View>

          <RiseIn style={styles.form} delay={40}>
          <View style={styles.fields}>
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
            <View style={styles.divider} />
            <View style={styles.passwordRow}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry={hidden}
                placeholder="Password"
                placeholderTextColor={MUTED}
                style={[styles.input, styles.passwordInput]}
                textContentType="password"
                autoComplete="password"
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
                onPress={() => setHidden((value) => !value)}
                onPressIn={() => touch('select')}
                hitSlop={8}
                style={styles.eyeButton}>
                <SymbolView
                  name={{
                    ios: hidden ? 'eye.slash' : 'eye',
                    android: hidden ? 'visibility_off' : 'visibility',
                    web: hidden ? 'visibility_off' : 'visibility',
                  }}
                  size={22}
                  tintColor={palette.danfe.crimson}
                />
              </Pressable>
            </View>
          </View>

          <AuthButton
            label="SIGN IN"
            disabled={!canSubmit}
            onPress={() => {
              void signIn();
            }}
            style={styles.signInButton}
          />
          {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.push({ pathname: '/forgot-password', params: { email: email.trim() } })
            }
            onPressIn={() => touch('tap')}
            style={styles.forgotButton}>
            <Text style={styles.forgotLabel}>FORGOT PASSWORD</Text>
          </Pressable>
          </RiseIn>

          <RiseIn delay={140}>
            <Text style={styles.legal}>
            By signing in to Bolnu, you agree to our{' '}
            <Text accessibilityRole="link" style={styles.legalLink} onPress={() => {
              touch('tap');
              router.push('/terms');
            }}>
              Terms
            </Text>{' '}
            and{' '}
            <Text
              accessibilityRole="link"
              style={styles.legalLink}
              onPress={() => {
                touch('tap');
                router.push('/privacy');
              }}>
              Privacy Policy
            </Text>
            .
          </Text>
          </RiseIn>
        </ScrollView>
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
    flexGrow: 1,
    paddingBottom: 24,
  },
  form: {
    flex: 1,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    justifyContent: 'center',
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
  fields: {
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 16,
    backgroundColor: FIELD_COLOR,
    overflow: 'hidden',
  },
  input: {
    height: 56,
    paddingHorizontal: 16,
    fontFamily: Fonts.rounded,
    fontSize: 16,
    color: palette.ink,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E5E5E5',
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
  },
  eyeButton: {
    width: 48,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInButton: {
    marginTop: 16,
    marginHorizontal: 16,
  },
  forgotButton: {
    alignSelf: 'center',
    marginTop: 22,
    padding: 8,
  },
  forgotLabel: {
    fontFamily: Fonts.rounded,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: palette.danfe.crimson,
  },
  legal: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    paddingTop: 24,
    paddingHorizontal: 32,
    textAlign: 'center',
    fontFamily: Fonts.rounded,
    fontSize: 13,
    lineHeight: 18,
    color: MUTED,
  },
  legalLink: {
    color: palette.danfe.crimson,
    fontWeight: '700',
  },
  error: {
    marginTop: 12,
    paddingHorizontal: 24,
    textAlign: 'center',
    fontFamily: Fonts.rounded,
    fontSize: 14,
    color: palette.coral,
  },
});
