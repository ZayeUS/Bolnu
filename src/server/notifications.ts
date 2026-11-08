import { getSql } from '@/server/db';
import { findUser } from '@/server/users';
import type { ReminderPreference } from '@/types/reminder';

export const DAILY_REMINDER = 'daily_reminder';
const DAILY_REMINDER_TIME = '17:00:00';
const PUSH_TOKEN = /^(ExponentPushToken|ExpoPushToken)\[[A-Za-z0-9_-]{10,140}\]$/;

export function cleanPushToken(value: unknown): string | null {
  if (value == null || value === '') return null;
  if (typeof value !== 'string' || !PUSH_TOKEN.test(value.trim())) {
    throw new Error('Invalid push token');
  }
  return value.trim();
}

type ReminderRow = {
  notification_type: string;
  scheduled_time: unknown;
  days_of_week: unknown;
  is_enabled: boolean;
};

function asDays(value: unknown): number[] {
  if (Array.isArray(value)) {
    return value.map((day) => Number(day)).filter((day) => day >= 1 && day <= 7);
  }
  if (typeof value === 'string') {
    return value
      .replace(/[{}]/g, '')
      .split(',')
      .map((day) => Number(day.trim()))
      .filter((day) => day >= 1 && day <= 7);
  }
  return [1, 2, 3, 4, 5, 6, 7];
}

function asTime(value: unknown): string {
  if (typeof value === 'string') return value.slice(0, 8);
  if (value instanceof Date) return value.toISOString().slice(11, 19);
  return DAILY_REMINDER_TIME;
}

function toPreference(row: ReminderRow): ReminderPreference {
  return {
    notification_type: row.notification_type,
    scheduled_time: asTime(row.scheduled_time),
    days_of_week: asDays(row.days_of_week),
    is_enabled: row.is_enabled,
  };
}

export async function findDailyReminder(userId: string): Promise<ReminderPreference | null> {
  const sql = getSql();
  const rows = await sql`
    SELECT notification_type, scheduled_time, days_of_week, is_enabled
    FROM user_notifications
    WHERE user_id = ${userId}
      AND notification_type = ${DAILY_REMINDER}
    LIMIT 1
  `;
  const row = rows[0] as ReminderRow | undefined;
  return row ? toPreference(row) : null;
}

export async function saveDailyReminder(
  userId: string,
  enabled: boolean,
  expoPushToken: string | null,
): Promise<ReminderPreference> {
  const profile = await findUser(userId);
  if (!profile) {
    throw new Error('Finish creating your profile first');
  }

  const sql = getSql();
  if (enabled && expoPushToken) {
    await sql`
      UPDATE users
      SET notifications_enabled = true,
          expo_push_token = ${expoPushToken}
      WHERE id = ${userId}
    `;
  } else {
    await sql`
      UPDATE users
      SET notifications_enabled = ${enabled}
      WHERE id = ${userId}
    `;
  }

  const rows = await sql`
    INSERT INTO user_notifications (user_id, notification_type, scheduled_time, days_of_week, is_enabled)
    VALUES (
      ${userId},
      ${DAILY_REMINDER},
      ${DAILY_REMINDER_TIME}::time,
      ARRAY[1, 2, 3, 4, 5, 6, 7]::int[],
      ${enabled}
    )
    ON CONFLICT (user_id, notification_type) DO UPDATE
      SET is_enabled = EXCLUDED.is_enabled,
          scheduled_time = EXCLUDED.scheduled_time,
          days_of_week = EXCLUDED.days_of_week
    RETURNING notification_type, scheduled_time, days_of_week, is_enabled
  `;

  const row = rows[0] as ReminderRow | undefined;
  if (!row) {
    throw new Error('Could not save reminder');
  }
  return toPreference(row);
}

export async function storePushToken(userId: string, expoPushToken: string): Promise<void> {
  const sql = getSql();
  await sql`
    UPDATE users
    SET expo_push_token = ${expoPushToken}
    WHERE id = ${userId}
      AND notifications_enabled = true
      AND EXISTS (
        SELECT 1
        FROM user_notifications
        WHERE user_id = ${userId}
          AND notification_type = ${DAILY_REMINDER}
          AND is_enabled = true
      )
  `;
}
