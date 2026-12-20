import type { Board, Entry } from '../protocol.ts';
import type { Config } from './config.ts';

const BOARD_SIZE = 10;

export async function leaderboard(config: Config, level: number): Promise<Board> {
  const { results } = await config.db
    .prepare(
      'SELECT u.nickname, s.score, s.accuracy FROM scores s JOIN users u ON u.sub = s.sub WHERE s.level = ?1 ORDER BY s.score DESC, s.achieved_at LIMIT ?2',
    )
    .bind(level, BOARD_SIZE)
    .all<Entry>();
  return { entries: results };
}
