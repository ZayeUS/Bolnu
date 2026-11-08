import Constants from 'expo-constants';
import { Platform } from 'react-native';

import type { LearningPath } from '@/types/path';

function apiBase(): string {
  if (Platform.OS === 'web') return '';
  const host = Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost;
  return host ? `http://${host}` : '';
}

async function readPayload(response: Response): Promise<{ path?: LearningPath; error?: string }> {
  return (await response.json()) as { path?: LearningPath; error?: string };
}

export async function fetchPath(idToken: string, moduleSlug?: string | null): Promise<LearningPath> {
  const query = moduleSlug ? `?module=${encodeURIComponent(moduleSlug)}` : '';
  const response = await fetch(`${apiBase()}/api/path${query}`, {
    cache: 'no-store',
    headers: { Authorization: `Bearer ${idToken}` },
  });
  const payload = await readPayload(response);
  if (!response.ok || !payload.path) {
    throw new Error(payload.error ?? 'Could not load the path');
  }
  return payload.path;
}

export async function completePathNode(
  idToken: string,
  nodeId: number,
  mistakes: number,
): Promise<LearningPath> {
  const response = await fetch(`${apiBase()}/api/path`, {
    method: 'POST',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ nodeId, mistakes }),
  });
  const payload = await readPayload(response);
  if (!response.ok || !payload.path) {
    throw new Error(payload.error ?? 'Could not finish that lesson');
  }
  return payload.path;
}

export async function checkIn(idToken: string): Promise<LearningPath> {
  const response = await fetch(`${apiBase()}/api/check-in`, {
    method: 'POST',
    cache: 'no-store',
    headers: { Authorization: `Bearer ${idToken}` },
  });
  const payload = await readPayload(response);
  if (!response.ok || !payload.path) {
    throw new Error(payload.error ?? 'Could not check in');
  }
  return payload.path;
}
