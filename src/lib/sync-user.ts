import Constants from 'expo-constants';
import { Platform } from 'react-native';

import type { UserProfile } from '@/types/user';

function apiBase(): string {
  if (Platform.OS === 'web') return '';

  const host = Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost;
  return host ? `http://${host}` : '';
}

async function readPayload(response: Response): Promise<{ user?: UserProfile; error?: string }> {
  return (await response.json()) as { user?: UserProfile; error?: string };
}

export async function fetchProfile(idToken: string): Promise<UserProfile | null> {
  const response = await fetch(`${apiBase()}/api/users`, {
    headers: { Authorization: `Bearer ${idToken}` },
  });

  if (response.status === 404) return null;

  const payload = await readPayload(response);
  if (!response.ok || !payload.user) {
    throw new Error(payload.error ?? 'Could not load profile');
  }

  return payload.user;
}

export async function saveProfile(idToken: string, displayName: string): Promise<UserProfile> {
  const response = await fetch(`${apiBase()}/api/users`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ displayName, termsAccepted: true }),
  });

  const payload = await readPayload(response);
  if (!response.ok || !payload.user) {
    throw new Error(payload.error ?? 'Could not save profile');
  }

  return payload.user;
}
