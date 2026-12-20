import { NICKNAME_PATTERN, type Account, type Nickname, type Session } from '../protocol.ts';
import { googleSubject, issue } from './auth.ts';
import type { Config } from './config.ts';
import { HttpError } from './http.ts';
import { fields, text } from './parse.ts';

const NICKNAME = new RegExp(`^${NICKNAME_PATTERN}$`);
const JWT = /^[\w-]+\.[\w-]+\.[\w-]+$/;

export async function account(config: Config, sub: string): Promise<Account> {
  const row = await config.db.prepare('SELECT nickname FROM users WHERE sub = ?1').bind(sub).first<Account>();
  if (row === null) throw new HttpError(401, 'unknown account');
  return { nickname: row.nickname };
}

export async function login(config: Config, body: unknown): Promise<Session> {
  const sub = await googleSubject(text(fields(body).credential, JWT, 'credential'), config.clientId);
  await config.db
    .prepare('INSERT INTO users (sub, created_at) VALUES (?1, ?2) ON CONFLICT (sub) DO NOTHING')
    .bind(sub, Date.now())
    .run();
  const { nickname } = await account(config, sub);
  return { token: await issue(sub, config.secret), nickname };
}

export async function rename(config: Config, sub: string, body: unknown): Promise<Nickname> {
  const nickname = text(fields(body).nickname, NICKNAME, 'nickname');
  const result = await config.db
    .prepare(
      'UPDATE users SET nickname = ?1 WHERE sub = ?2 AND NOT EXISTS (SELECT 1 FROM users WHERE nickname = ?1 AND sub != ?2)',
    )
    .bind(nickname, sub)
    .run();
  if (result.meta.changes === 0) throw new HttpError(409, 'nickname already taken');
  return { nickname };
}
