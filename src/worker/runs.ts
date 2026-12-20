import { DURATION } from '../game/constants.ts';
import { replay } from '../game/replay.ts';
import { randomSeed } from '../game/rng.ts';
import type { Layout, Setup } from '../game/target.ts';
import type { Ranking, Run } from '../protocol.ts';
import type { Config } from './config.ts';
import { HttpError } from './http.ts';
import { clicks, fields } from './parse.ts';

const RUN_LIFETIME = 10 * 60 * 1000;

interface Started extends Setup {
  readonly started_at: number;
}

export async function startRun(config: Config, sub: string, layout: Layout): Promise<Run> {
  const run = { id: crypto.randomUUID(), seed: randomSeed() };
  const now = Date.now();
  const [, inserted] = await config.db.batch([
    config.db.prepare('DELETE FROM runs WHERE sub = ?1 OR started_at < ?2').bind(sub, now - RUN_LIFETIME),
    config.db
      .prepare(
        'INSERT INTO runs (id, sub, seed, level, width, height, started_at) SELECT ?1, sub, ?2, ?3, ?4, ?5, ?6 FROM users WHERE sub = ?7 AND nickname IS NOT NULL',
      )
      .bind(run.id, run.seed, layout.level, layout.width, layout.height, now, sub),
  ]);
  if (inserted?.meta.changes !== 1) throw new HttpError(409, 'choose a nickname first');
  return run;
}

export async function finishRun(config: Config, sub: string, id: string, body: unknown): Promise<Ranking> {
  const run = await config.db
    .prepare('DELETE FROM runs WHERE id = ?1 AND sub = ?2 RETURNING seed, level, width, height, started_at')
    .bind(id, sub)
    .first<Started>();
  if (run === null) throw new HttpError(404, 'run not found');
  const elapsed = Date.now() - run.started_at;
  if (elapsed < DURATION || elapsed > RUN_LIFETIME) throw new HttpError(422, 'run timing rejected');
  const summary = replay(run, clicks(fields(body).clicks, run));
  const [, standing] = await config.db.batch<Omit<Ranking, 'score'>>([
    config.db
      .prepare(
        'INSERT INTO scores (sub, level, score, accuracy, achieved_at) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT (sub, level) DO UPDATE SET score = excluded.score, accuracy = excluded.accuracy, achieved_at = excluded.achieved_at WHERE excluded.score > scores.score',
      )
      .bind(sub, run.level, summary.score, summary.accuracy, Date.now()),
    config.db
      .prepare(
        'SELECT s.score AS best, (SELECT COUNT(*) FROM scores o WHERE o.level = s.level AND o.score > s.score) + 1 AS rank FROM scores s WHERE s.sub = ?1 AND s.level = ?2',
      )
      .bind(sub, run.level),
  ]);
  const position = standing?.results[0];
  if (position === undefined) throw new Error(`score for ${sub} on level ${String(run.level)} was not stored`);
  return { score: summary.score, ...position };
}
