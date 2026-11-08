import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { ReminderPreference } from '@/types/reminder';

const REMINDER_HOUR = 17;
const REMINDER_MINUTE = 0;
const HORIZON_DAYS = 21;
const IDENTIFIER_PREFIX = 'bolnu-daily-reminder-';
const CHANNEL_ID = 'daily-reminder';

let handlerReady = false;

function apiBase(): string {
  if (Platform.OS === 'web') return '';
  const host = Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost;
  return host ? `http://${host}` : '';
}

function ensureHandler() {
  if (handlerReady || Platform.OS === 'web') return;
  handlerReady = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

async function readPayload(response: Response): Promise<{ notification?: ReminderPreference; error?: string }> {
  return (await response.json()) as { notification?: ReminderPreference; error?: string };
}

export async function fetchReminder(idToken: string): Promise<ReminderPreference | null> {
  const response = await fetch(`${apiBase()}/api/notifications`, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (response.status === 404) return null;
  const payload = await readPayload(response);
  if (!response.ok || !payload.notification) {
    throw new Error(payload.error ?? 'Could not load reminders');
  }
  return payload.notification;
}

export async function readExpoPushToken(): Promise<string | null> {
  if (Platform.OS === 'web') return null;
  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) return null;

  try {
    const token = await Notifications.getExpoPushTokenAsync({ projectId });
    return token.data;
  } catch {
    return null;
  }
}

export async function saveReminder(
  idToken: string,
  enabled: boolean,
  expoPushToken?: string | null,
): Promise<ReminderPreference> {
  const response = await fetch(`${apiBase()}/api/notifications`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      enabled,
      expoPushToken: expoPushToken || undefined,
    }),
  });
  const payload = await readPayload(response);
  if (!response.ok || !payload.notification) {
    throw new Error(payload.error ?? 'Could not save reminder');
  }
  return payload.notification;
}

function upcomingReminderDates(): Date[] {
  const cursor = new Date();
  cursor.setHours(REMINDER_HOUR, REMINDER_MINUTE, 0, 0);
  cursor.setDate(cursor.getDate() + 1);

  return Array.from({ length: HORIZON_DAYS }, (_, index) => {
    const date = new Date(cursor);
    date.setDate(cursor.getDate() + index);
    return date;
  });
}

export async function clearDailyReminders(): Promise<void> {
  if (Platform.OS === 'web') return;
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((request) => request.identifier.startsWith(IDENTIFIER_PREFIX))
      .map((request) => Notifications.cancelScheduledNotificationAsync(request.identifier)),
  );
}

async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Practice reminders',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

export async function scheduleDailyReminders(): Promise<void> {
  if (Platform.OS === 'web') return;
  ensureHandler();
  await ensureChannel();
  await clearDailyReminders();

  await Promise.all(
    upcomingReminderDates().map((date, index) =>
      Notifications.scheduleNotificationAsync({
        identifier: `${IDENTIFIER_PREFIX}${index}`,
        content: {
          title: 'Time to practice',
          body: 'Your Nepali lesson is waiting.',
          data: { type: 'daily_reminder' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date,
          channelId: CHANNEL_ID,
        },
      }),
    ),
  );
}

function notificationsAllowed(response: Notifications.NotificationPermissionsStatus): boolean {
  const iosStatus = response.ios?.status;
  return (
    response.granted ||
    iosStatus === Notifications.IosAuthorizationStatus.AUTHORIZED ||
    iosStatus === Notifications.IosAuthorizationStatus.PROVISIONAL ||
    iosStatus === Notifications.IosAuthorizationStatus.EPHEMERAL
  );
}

export async function enableDailyReminder(): Promise<{ granted: boolean; needsSettings: boolean }> {
  if (Platform.OS === 'web') return { granted: false, needsSettings: false };

  // Ask iOS before any other notification call. A permission check first can
  // return immediately and the system dialog never appears on this tap.
  const started = Date.now();
  const response = await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: true,
      allowSound: true,
    },
  });
  ensureHandler();
  await ensureChannel();

  const granted = notificationsAllowed(response);
  const dialogShown = Date.now() - started > 500;
  return { granted, needsSettings: !granted && !dialogShown };
}

export async function syncDailyReminder(idToken: string): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const reminder = await fetchReminder(idToken);
    if (!reminder?.is_enabled) {
      await clearDailyReminders();
      return;
    }
    const permission = await Notifications.getPermissionsAsync();
    if (permission.status !== 'granted') {
      await clearDailyReminders();
      return;
    }
    await scheduleDailyReminders();
    const expoPushToken = await readExpoPushToken();
    if (expoPushToken) await saveReminder(idToken, true, expoPushToken);
  } catch {
    // Keep the reminders already on the device if the schedule cannot be refreshed.
  }
}
