import { fetchReminder } from '@/lib/reminders';
import { fetchProfile } from '@/lib/sync-user';

export async function destinationForToken(
  idToken: string,
): Promise<'/onboarding' | '/reminders' | '/dashboard'> {
  const profile = await fetchProfile(idToken);
  if (!profile?.display_name) return '/onboarding';
  const reminder = await fetchReminder(idToken);
  return reminder ? '/dashboard' : '/reminders';
}
