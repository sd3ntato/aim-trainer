import type { Board, Entry } from '../protocol.ts';
import type { Config } from './config.ts';

const BOARD_SIZE = 10;

export async function leaderboard(config: Config): Promise<Board> {
  const { results } = await config.db
    .prepare(
      'SELECT u.nickname, s.score, s.level, s.accuracy FROM scores s JOIN users u ON u.sub = s.sub ORDER BY s.score DESC, s.achieved_at LIMIT ?1',
    )
    .bind(BOARD_SIZE)
    .all<Entry>();
  return { entries: results };
}
