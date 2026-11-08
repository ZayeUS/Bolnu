import { checkInToday } from '@/server/path';
import { lookupFirebaseAccount } from '@/server/users';

function bearerToken(request: Request): string {
  const header = request.headers.get('authorization') ?? '';
  return header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
}

export async function POST(request: Request) {
  const idToken = bearerToken(request);
  if (!idToken) {
    return Response.json({ error: 'Missing Firebase session' }, { status: 401 });
  }

  try {
    const account = await lookupFirebaseAccount(idToken);
    const path = await checkInToday(account.localId);
    return Response.json({ path });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not check in';
    if (message === 'Invalid Firebase session') {
      return Response.json({ error: message }, { status: 401 });
    }
    if (message === 'Finish creating your profile first') {
      return Response.json({ error: message }, { status: 409 });
    }
    return Response.json({ error: 'Could not check in' }, { status: 500 });
  }
}
