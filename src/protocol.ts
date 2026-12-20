import type { Click } from './game/game.ts';

export const NICKNAME_PATTERN = '[A-Za-z0-9_-]{3,16}';

export interface Account {
  readonly nickname: string | null;
}

export interface Session extends Account {
  readonly token: string;
}

export interface Credential {
  readonly credential: string;
}

export interface Nickname {
  readonly nickname: string;
}

export interface Run {
  readonly id: string;
  readonly seed: number;
}

export interface Submission {
  readonly clicks: readonly Click[];
}

export interface Ranking {
  readonly score: number;
  readonly best: number;
  readonly rank: number;
}

export interface Entry {
  readonly nickname: string;
  readonly score: number;
  readonly level: number;
  readonly accuracy: number;
}

export interface Board {
  readonly entries: readonly Entry[];
}

export interface Failure {
  readonly error: string;
}
