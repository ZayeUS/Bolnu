import { getSql } from '@/server/db';
import type { UserProfile } from '@/types/user';

const NAME_MAX = 40;

type FirebaseAccount = {
  localId: string;
  email?: string;
  displayName?: string;
};

export async function lookupFirebaseAccount(idToken: string): Promise<FirebaseAccount> {
  const apiKey = process.env.EXPO_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) {
    throw new Error('Missing EXPO_PUBLIC_FIREBASE_API_KEY.');
  }

  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    },
  );

  if (!response.ok) {
    throw new Error('Invalid Firebase session');
  }

  const payload = (await response.json()) as { users?: FirebaseAccount[] };
  const account = payload.users?.[0];
  if (!account?.localId) {
    throw new Error('Invalid Firebase session');
  }

  return account;
}

export function cleanDisplayName(value: unknown): string {
  if (typeof value !== 'string') {
    throw new Error('Enter a name up to 40 characters');
  }

  const name = value.replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim();
  if (name.length < 1 || name.length > NAME_MAX) {
    throw new Error('Enter a name up to 40 characters');
  }

  return name;
}

export async function findUser(id: string): Promise<UserProfile | null> {
  const sql = getSql();
  const rows = await sql`
    SELECT id, email, display_name, created_at
    FROM users
    WHERE id = ${id}
    LIMIT 1
  `;

  return (rows[0] as UserProfile | undefined) ?? null;
}

export async function saveUserProfile(
  account: FirebaseAccount,
  displayName: string,
  termsAccepted: boolean,
): Promise<UserProfile> {
  if (!account.email) {
    throw new Error('Firebase account has no email');
  }

  const existing = await findUser(account.localId);
  if (!existing && termsAccepted !== true) {
    throw new Error('Accept the terms to create an account');
  }

  const sql = getSql();
  const rows = await sql`
    INSERT INTO users (id, email, display_name, terms_accepted_at)
    VALUES (${account.localId}, ${account.email}, ${displayName}, NOW())
    ON CONFLICT (id) DO UPDATE
      SET email = EXCLUDED.email,
          display_name = EXCLUDED.display_name
    RETURNING id, email, display_name, created_at
  `;

  const row = rows[0];
  if (!row) {
    throw new Error('Could not save profile');
  }

  return row as UserProfile;
}
