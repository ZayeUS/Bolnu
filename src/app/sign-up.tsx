import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { createUserWithEmailAndPassword } from 'firebase/auth';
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
import { auth } from '@/lib/firebase';

const FIELD_COLOR = '#F7F7F7';
const MUTED = '#AFAFAF';
const LABEL = '#4B4B4B';

export default function SignUpScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [hidden, setHidden] = useState(true);
  const [accepted, setAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const canSubmit =
    email.trim().length > 0 && password.length >= 6 && accepted && !submitting;

  async function createAccount() {
    if (!canSubmit) return;
    setErrorMessage(null);
    setSubmitting(true);
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password);
      router.replace('/onboarding');
    } catch (error) {
      setErrorMessage(authErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content} bounces={false}>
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
            <Text style={styles.title}>Create your account</Text>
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
                textContentType="newPassword"
                autoComplete="new-password"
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
          <Text style={styles.hint}>Use at least 6 characters.</Text>

          <View style={styles.termsRow}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: accepted }}
              accessibilityLabel="Agree to the Terms of Service and Privacy Policy"
              onPress={() => setAccepted((value) => !value)}
              onPressIn={() => touch('select')}
              hitSlop={8}>
              <View style={[styles.checkbox, accepted && styles.checkboxOn]}>
                {accepted ? <Text style={styles.check}>✓</Text> : null}
              </View>
            </Pressable>
            <Text style={styles.termsText}>
              I agree to the{' '}
              <Text
                accessibilityRole="link"
                style={styles.termsLink}
                onPress={() => {
                  touch('tap');
                  router.push('/terms');
                }}>
                Terms of Service
              </Text>{' '}
              and{' '}
              <Text
                accessibilityRole="link"
                style={styles.termsLink}
                onPress={() => {
                  touch('tap');
                  router.push('/privacy');
                }}>
                Privacy Policy
              </Text>
              .
            </Text>
          </View>

          <AuthButton
            label="CREATE ACCOUNT"
            disabled={!canSubmit}
            onPress={() => {
              void createAccount();
            }}
            style={styles.button}
          />
          {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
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
  hint: {
    marginTop: 10,
    marginHorizontal: 20,
    fontFamily: Fonts.rounded,
    fontSize: 13,
    color: MUTED,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: 22,
    marginHorizontal: 20,
  },
  checkbox: {
    width: 24,
    height: 24,
    marginTop: 1,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: palette.danfe.crimson,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: {
    backgroundColor: palette.danfe.crimson,
  },
  check: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 18,
  },
  termsText: {
    flex: 1,
    fontFamily: Fonts.rounded,
    fontSize: 15,
    lineHeight: 22,
    color: LABEL,
  },
  termsLink: {
    color: palette.danfe.crimson,
    fontWeight: '800',
  },
  button: {
    marginTop: 22,
    marginHorizontal: 16,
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
