import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export type TouchKind = 'tap' | 'select' | 'success' | 'wrong';

const HAPTICS_KEY = 'bolnu.haptics';
let hapticsEnabled = true;

export function hapticsAreEnabled() {
  return hapticsEnabled;
}

export async function loadHapticsPreference() {
  const stored = await AsyncStorage.getItem(HAPTICS_KEY);
  hapticsEnabled = stored !== 'off';
  return hapticsEnabled;
}

export async function setHapticsEnabled(enabled: boolean) {
  hapticsEnabled = enabled;
  await AsyncStorage.setItem(HAPTICS_KEY, enabled ? 'on' : 'off');
}

export function touch(kind: TouchKind = 'tap') {
  if (Platform.OS === 'web' || !hapticsEnabled) return;

  const pulse =
    kind === 'success'
      ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      : kind === 'wrong'
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
        : kind === 'select'
          ? Haptics.selectionAsync()
          : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

  void pulse.catch(() => undefined);
}
