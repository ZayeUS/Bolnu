import { cleanPushToken, findDailyReminder, saveDailyReminder, storePushToken } from '@/server/notifications';
import { lookupFirebaseAccount } from '@/server/users';

function bearerToken(request: Request): string {
  const header = request.headers.get('authorization') ?? '';
  return header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
}

function errorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : 'Could not save reminder';
  if (message === 'Invalid Firebase session') {
    return Response.json({ error: message }, { status: 401 });
  }
  if (message === 'Finish creating your profile first') {
    return Response.json({ error: message }, { status: 409 });
  }
  if (message === 'Choose whether to enable reminders' || message === 'Invalid push token') {
    return Response.json({ error: message }, { status: 400 });
  }
  return Response.json({ error: 'Could not save reminder' }, { status: 500 });
}

export async function GET(request: Request) {
  const idToken = bearerToken(request);
  if (!idToken) {
    return Response.json({ error: 'Missing Firebase session' }, { status: 401 });
  }

  try {
    const account = await lookupFirebaseAccount(idToken);
    const notification = await findDailyReminder(account.localId);
    if (!notification) {
      return Response.json({ error: 'Reminder not found' }, { status: 404 });
    }
    return Response.json({ notification });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  const idToken = bearerToken(request);
  if (!idToken) {
    return Response.json({ error: 'Missing Firebase session' }, { status: 401 });
  }

  let enabled: unknown;
  let expoPushToken: string | null;
  try {
    const body = (await request.json()) as { enabled?: unknown; expoPushToken?: unknown };
    enabled = body.enabled;
    expoPushToken = cleanPushToken(body.expoPushToken);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Choose whether to enable reminders';
    return Response.json(
      { error: message === 'Invalid push token' ? message : 'Choose whether to enable reminders' },
      { status: 400 },
    );
  }

  if (typeof enabled !== 'boolean' && !expoPushToken) {
    return Response.json({ error: 'Choose whether to enable reminders' }, { status: 400 });
  }

  try {
    const account = await lookupFirebaseAccount(idToken);
    const notification =
      typeof enabled === 'boolean'
        ? await saveDailyReminder(account.localId, enabled, enabled ? expoPushToken : null)
        : await findDailyReminder(account.localId);
    if (expoPushToken && enabled !== false) {
      await storePushToken(account.localId, expoPushToken);
    }
    if (!notification) {
      return Response.json({ error: 'Reminder not found' }, { status: 404 });
    }
    return Response.json({ notification });
  } catch (error) {
    return errorResponse(error);
  }
}
