export interface Env {
  readonly DB: D1Database;
  readonly LIMITER: RateLimit;
  readonly GOOGLE_CLIENT_ID: string | undefined;
  readonly SESSION_SECRET: string | undefined;
  readonly ALLOWED_ORIGINS: string | undefined;
}

export interface Config {
  readonly db: D1Database;
  readonly limiter: RateLimit;
  readonly clientId: string;
  readonly secret: Uint8Array;
  readonly origins: readonly string[];
}

const MIN_SECRET_LENGTH = 32;

function required(name: string, value: string | undefined): string {
  if (!value) throw new Error(`${name} is not configured`);
  return value;
}

export function configure(env: Env): Config {
  const secret = required('SESSION_SECRET', env.SESSION_SECRET);
  if (secret.length < MIN_SECRET_LENGTH) throw new Error('SESSION_SECRET is too short');
  const origins = required('ALLOWED_ORIGINS', env.ALLOWED_ORIGINS).split(',').map(origin => origin.trim());
  return {
    db: env.DB,
    limiter: env.LIMITER,
    clientId: required('GOOGLE_CLIENT_ID', env.GOOGLE_CLIENT_ID),
    secret: new TextEncoder().encode(secret),
    origins,
  };
}
