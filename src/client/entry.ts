import type { Click } from '../game/game.ts';
import type { Layout } from '../game/target.ts';
import type { Ranking, Run } from '../protocol.ts';
import { finishRun, startRun } from './api.ts';
import { authorized, identity } from './session.ts';

export interface Ranked {
  readonly run: Run;
}

export interface Unranked {
  readonly run: null;
  readonly reason: string;
}

export type Reservation = Ranked | Unranked;

export function unrankedReason(): string | null {
  const { token, nickname } = identity();
  if (token === null) return 'sign in to join the leaderboard';
  if (nickname === null) return 'choose a nickname to join the leaderboard';
  return null;
}

export async function reserve(layout: Layout): Promise<Reservation> {
  const reason = unrankedReason();
  return reason === null ? { run: await startRun(authorized(), layout) } : { run: null, reason };
}

export function submit(run: Run, clicks: readonly Click[]): Promise<Ranking> {
  return finishRun(authorized(), run.id, clicks);
}
