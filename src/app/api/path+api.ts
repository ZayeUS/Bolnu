import { completeLearningNode, getLearningPath } from '@/server/path';
import { lookupFirebaseAccount } from '@/server/users';

const CLIENT_ERRORS = new Set(['Finish creating your profile first', 'That lesson is not open yet']);

function bearerToken(request: Request): string {
  const header = request.headers.get('authorization') ?? '';
  return header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
}

function errorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : 'Could not load the path';
  if (message === 'Invalid Firebase session') {
    return Response.json({ error: message }, { status: 401 });
  }
  if (CLIENT_ERRORS.has(message)) {
    return Response.json({ error: message }, { status: 409 });
  }
  return Response.json({ error: 'Could not load the path' }, { status: 500 });
}

export async function GET(request: Request) {
  const idToken = bearerToken(request);
  if (!idToken) {
    return Response.json({ error: 'Missing Firebase session' }, { status: 401 });
  }

  try {
    const account = await lookupFirebaseAccount(idToken);
    const moduleSlug = new URL(request.url).searchParams.get('module');
    if (moduleSlug && !/^[a-z0-9-]{1,40}$/.test(moduleSlug)) {
      return Response.json({ error: 'That lesson is not open yet' }, { status: 409 });
    }
    const path = await getLearningPath(account.localId, moduleSlug);
    return Response.json({ path });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  const idToken = bearerToken(request);
  if (!idToken) {
    return Response.json({ error: 'Missing Firebase session' }, { status: 401 });
  }

  let body: { nodeId?: unknown; mistakes?: unknown };
  try {
    body = (await request.json()) as { nodeId?: unknown; mistakes?: unknown };
  } catch {
    return Response.json({ error: 'That lesson is not open yet' }, { status: 409 });
  }

  try {
    const account = await lookupFirebaseAccount(idToken);
    const nodeId = typeof body.nodeId === 'number' ? body.nodeId : Number(body.nodeId);
    const mistakes = typeof body.mistakes === 'number' ? body.mistakes : Number(body.mistakes ?? 0);
    const path = await completeLearningNode(account.localId, nodeId, mistakes);
    return Response.json({ path });
  } catch (error) {
    return errorResponse(error);
  }
}
