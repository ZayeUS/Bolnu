import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { useEffect, useRef, useState } from 'react';
import { AppState, Linking, Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthButton } from '@/components/ui/auth-button';
import { RiseIn } from '@/components/motion/rise-in';
import { Fonts, palette } from '@/constants/theme';
import { auth } from '@/lib/firebase';
import {
  clearDailyReminders,
  enableDailyReminder,
  fetchReminder,
  readExpoPushToken,
  saveReminder,
  scheduleDailyReminders,
} from '@/lib/reminders';
import { fetchProfile } from '@/lib/sync-user';
import { hapticsAreEnabled, loadHapticsPreference, setHapticsEnabled, touch } from '@/lib/touch';

const CHOICES = [5, 7, 9];
const ANSWER = 7;

export default function ParentsScreen() {
  const [passed, setPassed] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [hapticsOn, setHapticsOn] = useState(hapticsAreEnabled);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const waitingForSettings = useRef(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.replace('/');
        return;
      }
      setEmail(user.email ?? '');
      void user.getIdToken().then(async (idToken) => {
        const profile = await fetchProfile(idToken).catch(() => null);
        setName(profile?.display_name ?? user.displayName ?? '');
        const reminder = await fetchReminder(idToken).catch(() => null);
        setEnabled(Boolean(reminder?.is_enabled));
        setHapticsOn(await loadHapticsPreference());
        setReady(true);
      });
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!passed) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active' || !waitingForSettings.current) return;
      waitingForSettings.current = false;
      void finishSettingsReturn();
    });
    return () => subscription.remove();
  }, [passed]);

  async function persist(user: User, next: boolean) {
    const idToken = await user.getIdToken();
    const pushToken = next ? await readExpoPushToken() : null;
    await saveReminder(idToken, next, pushToken);
    if (next) await scheduleDailyReminders();
    else await clearDailyReminders();
  }

  async function finishSettingsReturn() {
    const user = auth.currentUser;
    if (!user || Platform.OS === 'web') return;
    const Notifications = await import('expo-notifications');
    const permission = await Notifications.getPermissionsAsync();
    if (permission.status !== 'granted') {
      setEnabled(false);
      setNotice('Turn on notifications in Settings, then come back.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await persist(user, true);
      setEnabled(true);
      setNotice(null);
    } catch (saveError) {
      setEnabled(false);
      setError(saveError instanceof Error ? saveError.message : 'Could not turn reminders on.');
    } finally {
      setSaving(false);
    }
  }

  async function setReminder(next: boolean) {
    if (saving || !ready) return;
    const user = auth.currentUser;
    if (!user) {
      router.replace('/');
      return;
    }

    setError(null);
    setNotice(null);
    const permissionRequest = next && Platform.OS !== 'web' ? enableDailyReminder() : null;
    const previous = enabled;
    setEnabled(next);
    setSaving(true);
    try {
      const permission = permissionRequest ? await permissionRequest : null;
      if (permission && !permission.granted) {
        setEnabled(false);
        await persist(user, false);
        if (permission.needsSettings) {
          waitingForSettings.current = true;
          setNotice('Turn on notifications in Settings, then come back.');
          await Linking.openSettings();
        } else {
          setNotice('Notifications stay off until they are allowed.');
        }
        return;
      }
      await persist(user, next);
    } catch (saveError) {
      setEnabled(previous);
      setError(saveError instanceof Error ? saveError.message : 'Could not update reminders.');
    } finally {
      setSaving(false);
    }
  }

  async function leave() {
    await signOut(auth);
    router.replace('/');
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back to the map"
        onPress={() => router.back()}
        onPressIn={() => touch('tap')}
        style={styles.back}>
        <Text style={styles.backLabel}>Back</Text>
      </Pressable>
      {passed ? (
        <View style={styles.content}>
          <RiseIn>
            <Text style={styles.kicker}>Grown-ups</Text>
            <Text style={styles.title}>Family settings</Text>
          </RiseIn>
          <RiseIn delay={40} style={styles.card}>
            <Text style={styles.cardLabel}>Learner</Text>
            <Text style={styles.cardValue}>{name || 'Your child'}</Text>
            <Text style={styles.cardMeta}>{email}</Text>
          </RiseIn>
          <RiseIn delay={80} style={styles.card}>
            <View style={styles.row}>
              <View style={styles.rowCopy}>
                <Text style={styles.cardLabel}>Practice reminders</Text>
                <Text style={styles.cardValue}>Get a reminder to come practice Nepali.</Text>
              </View>
              <Switch
                accessibilityLabel="Practice reminders"
                value={enabled}
                disabled={!ready || saving}
                onValueChange={(next) => void setReminder(next)}
                trackColor={{ false: '#E4E3F2', true: palette.danfe.teal }}
                thumbColor="#FFFFFF"
                ios_backgroundColor="#E4E3F2"
              />
            </View>
            {notice ? <Text style={styles.notice}>{notice}</Text> : null}
            {error ? <Text style={styles.wrong}>{error}</Text> : null}
          </RiseIn>
          <RiseIn delay={120} style={styles.card}>
            <View style={styles.row}>
              <View style={styles.rowCopy}>
                <Text style={styles.cardLabel}>Vibrations</Text>
                <Text style={styles.cardValue}>A small buzz when buttons are tapped.</Text>
              </View>
              <Switch
                accessibilityLabel="Vibrations"
                value={hapticsOn}
                disabled={!ready}
                onValueChange={(next) => {
                  setHapticsOn(next);
                  void setHapticsEnabled(next).then(() => {
                    if (next) touch('success');
                  });
                }}
                trackColor={{ false: '#E4E3F2', true: palette.danfe.teal }}
                thumbColor="#FFFFFF"
                ios_backgroundColor="#E4E3F2"
              />
            </View>
          </RiseIn>
          <RiseIn delay={160} style={styles.card}>
            <Text style={styles.cardLabel}>Bolnu Plus</Text>
            <Text style={styles.cardValue}>Bolnu is free right now.</Text>
            <Text style={styles.cardMeta}>Paid plans are not open yet.</Text>
          </RiseIn>
          <View style={styles.footer}>
            <AuthButton label="LOG OUT" variant="secondary" onPress={() => void leave()} />
          </View>
        </View>
      ) : (
        <View style={styles.content}>
          <Text style={styles.kicker}>Grown-ups only</Text>
          <Text style={styles.title}>What is 4 + 3?</Text>
          <View style={styles.choices}>
            {CHOICES.map((choice) => (
              <Choice
                key={choice}
                value={choice}
                onPick={(value) => {
                  if (value === ANSWER) {
                    touch('success');
                    setWrong(false);
                    setPassed(true);
                    return;
                  }
                  touch('wrong');
                  setWrong(true);
                }}
              />
            ))}
          </View>
          {wrong ? <Text style={styles.wrong}>Try another answer.</Text> : null}
        </View>
      )}
    </SafeAreaView>
  );
}

function Choice({ value, onPick }: { value: number; onPick: (value: number) => void }) {
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={String(value)}
      onPress={() => onPick(value)}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[styles.choice, pressed && styles.choicePressed]}>
      <Text style={styles.choiceLabel}>{value}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.danfe.cream,
  },
  back: {
    paddingHorizontal: 20,
    paddingTop: 8,
    minHeight: 40,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  backLabel: {
    fontFamily: Fonts.rounded,
    fontSize: 16,
    fontWeight: '700',
    color: palette.danfe.indigo,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  kicker: {
    fontFamily: Fonts.rounded,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: palette.danfe.crimson,
  },
  title: {
    marginTop: 6,
    fontFamily: Fonts.rounded,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800',
    color: palette.ink,
  },
  choices: {
    marginTop: 28,
    gap: 12,
  },
  choice: {
    height: 64,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: '#E4E3F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  choicePressed: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 2,
  },
  choiceLabel: {
    fontFamily: Fonts.rounded,
    fontSize: 24,
    fontWeight: '800',
    color: palette.ink,
  },
  wrong: {
    marginTop: 12,
    fontFamily: Fonts.rounded,
    fontSize: 15,
    lineHeight: 20,
    color: palette.coral,
  },
  notice: {
    marginTop: 10,
    fontFamily: Fonts.rounded,
    fontSize: 15,
    lineHeight: 20,
    color: '#4A476E',
  },
  card: {
    marginTop: 16,
    padding: 16,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E4E3F2',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowCopy: {
    flex: 1,
  },
  cardLabel: {
    fontFamily: Fonts.rounded,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: '#8E8BB0',
  },
  cardValue: {
    marginTop: 4,
    fontFamily: Fonts.rounded,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '800',
    color: palette.ink,
  },
  cardMeta: {
    marginTop: 2,
    fontFamily: Fonts.rounded,
    fontSize: 14,
    color: '#6E6A92',
  },
  footer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 12,
  },
});
