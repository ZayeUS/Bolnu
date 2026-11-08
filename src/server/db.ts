import { neon } from '@neondatabase/serverless';

function databaseUrl(): string {
  const raw = process.env.DATABASE_URL?.trim() ?? '';
  if (
    (raw.startsWith('"') && raw.endsWith('"')) ||
    (raw.startsWith("'") && raw.endsWith("'"))
  ) {
    return raw.slice(1, -1);
  }
  return raw;
}

export function getSql() {
  const url = databaseUrl();
  if (!url) {
    throw new Error('Missing DATABASE_URL. Pull it with neon env pull.');
  }

  return neon(url);
}
