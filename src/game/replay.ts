import { DURATION } from './constants.ts';
import { Game, type Click } from './game.ts';
import type { Summary } from './tally.ts';
import type { Setup } from './target.ts';

export function replay(setup: Setup, clicks: readonly Click[]): Summary {
  const game = new Game(setup);
  for (const click of clicks) game.click(click);
  game.advance(DURATION);
  return game.summary();
}
