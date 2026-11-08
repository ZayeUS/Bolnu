import { cleanDisplayName, findUser, lookupFirebaseAccount, saveUserProfile } from '@/server/users';

const CLIENT_ERRORS = new Set([
  'Enter a name up to 40 characters',
  'Accept the terms to create an account',
  'Firebase account has no email',
]);

function bearerToken(request: Request): string {
  const header = request.headers.get('authorization') ?? '';
  return header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
}

function errorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : 'Could not save profile';
  if (message === 'Invalid Firebase session') {
    return Response.json({ error: message }, { status: 401 });
  }
  if (CLIENT_ERRORS.has(message)) {
    return Response.json({ error: message }, { status: 400 });
  }
  return Response.json({ error: 'Could not save profile' }, { status: 500 });
}

export async function GET(request: Request) {
  const idToken = bearerToken(request);
  if (!idToken) {
    return Response.json({ error: 'Missing Firebase session' }, { status: 401 });
  }

  try {
    const account = await lookupFirebaseAccount(idToken);
    const user = await findUser(account.localId);
    if (!user) {
      return Response.json({ error: 'Profile not found' }, { status: 404 });
    }
    return Response.json({ user });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  const idToken = bearerToken(request);
  if (!idToken) {
    return Response.json({ error: 'Missing Firebase session' }, { status: 401 });
  }

  let body: { displayName?: unknown; termsAccepted?: unknown };
  try {
    body = (await request.json()) as { displayName?: unknown; termsAccepted?: unknown };
  } catch {
    return Response.json({ error: 'Enter a name up to 40 characters' }, { status: 400 });
  }

  try {
    const account = await lookupFirebaseAccount(idToken);
    const displayName = cleanDisplayName(body.displayName);
    const user = await saveUserProfile(account, displayName, body.termsAccepted === true);
    return Response.json({ user });
  } catch (error) {
    return errorResponse(error);
  }
}
