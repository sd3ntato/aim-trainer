import { randomSeed } from '../game/rng.ts';
import type { Layout } from '../game/target.ts';
import { loadBoard, showBoard } from './board.ts';
import { view } from './canvas.ts';
import { reserve, submit, type Reservation } from './entry.ts';
import { currentLevel, recordBest } from './level.ts';
import { report } from './report.ts';
import { Round } from './round.ts';

export type Stage = 'menu' | 'starting' | 'play' | 'end';

export interface App {
  stage: Stage;
  round: Round | null;
  endedAt: number;
  status: string;
}

export const app: App = { stage: 'menu', round: null, endedAt: 0, status: '' };

async function enter(layout: Layout): Promise<Reservation> {
  try {
    return await reserve(layout);
  } catch (error) {
    report(error);
    return { run: null, reason: 'leaderboard unavailable, this round is not ranked' };
  }
}

export async function begin(): Promise<void> {
  app.stage = 'starting';
  showBoard(false);
  const layout = { level: currentLevel(), width: view.width, height: view.height };
  const entry = await enter(layout);
  app.round = new Round({ ...layout, seed: entry.run?.seed ?? randomSeed() }, entry, performance.now());
  app.stage = 'play';
}

export async function finish(round: Round): Promise<void> {
  app.stage = 'end';
  app.endedAt = performance.now();
  showBoard(true);
  if (round.steady) recordBest(round.level, round.game.summary().score);
  const entry = round.reservation;
  app.status = entry.run === null ? entry.reason : 'submitting your score…';
  if (entry.run !== null) {
    const ranking = await submit(entry.run, round.clicks).catch((error: unknown) => {
      app.status = 'your score could not be submitted';
      throw error;
    });
    app.status = `leaderboard: your best ${String(ranking.best)} ranks #${String(ranking.rank)}`;
  }
  await loadBoard(round.level);
}
