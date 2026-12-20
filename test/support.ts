import { DURATION } from '../src/game/constants.ts';
import { Game, type Click } from '../src/game/game.ts';
import { mulberry32 } from '../src/game/rng.ts';
import { Spawner } from '../src/game/spawner.ts';
import { closesAt, type Setup, type Target } from '../src/game/target.ts';

export const SETUP: Setup = { seed: 1234567, level: 5, width: 1440, height: 900 };
const FRAME = 16.7;

export function schedule(setup: Setup): Target[] {
  const spawner = new Spawner(mulberry32(setup.seed), setup);
  const targets: Target[] = [];
  while (spawner.due(DURATION)) targets.push(spawner.spawn());
  return targets;
}

export function perfectClicks(setup: Setup): Click[] {
  return schedule(setup)
    .map(target => ({ t: closesAt(target), x: target.x, y: target.y }))
    .filter(click => click.t < DURATION)
    .sort((a, b) => a.t - b.t);
}

export function frameByFrame(setup: Setup, clicks: readonly Click[]): Game {
  const game = new Game(setup);
  let time = 0;
  for (const click of clicks) {
    for (; time < click.t; time += FRAME) game.advance(time);
    game.click(click);
  }
  game.advance(DURATION);
  return game;
}
