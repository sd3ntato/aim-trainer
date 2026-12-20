import type { Click } from '../game/game.ts';
import type { Layout } from '../game/target.ts';
import type { Account, Board, Credential, Failure, Nickname, Ranking, Run, Session, Submission } from '../protocol.ts';
import { API_URL } from './config.ts';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function call<T>(method: string, path: string, token: string | null, body: object | null): Promise<T> {
  const headers = new Headers();
  if (body !== null) headers.set('Content-Type', 'application/json');
  if (token !== null) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(`${API_URL}${path}`, { method, headers, body: body === null ? null : JSON.stringify(body) });
  if (!response.ok) throw new ApiError(response.status, ((await response.json()) as Failure).error);
  return (await response.json()) as T;
}

export function login(credential: string): Promise<Session> {
  return call('POST', '/api/login', null, { credential } satisfies Credential);
}

export function account(token: string): Promise<Account> {
  return call('GET', '/api/me', token, null);
}

export function rename(token: string, nickname: string): Promise<Nickname> {
  return call('PUT', '/api/nickname', token, { nickname } satisfies Nickname);
}

export function startRun(token: string, layout: Layout): Promise<Run> {
  return call('POST', '/api/runs', token, layout);
}

export function finishRun(token: string, id: string, clicks: readonly Click[]): Promise<Ranking> {
  return call('POST', `/api/runs/${id}`, token, { clicks } satisfies Submission);
}

export function leaderboard(level: number): Promise<Board> {
  return call('GET', `/api/leaderboard?level=${String(level)}`, null, null);
}
