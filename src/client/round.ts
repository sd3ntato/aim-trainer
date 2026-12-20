import { DURATION } from '../game/constants.ts';
import { Game, type Click } from '../game/game.ts';
import type { Setup } from '../game/target.ts';
import type { Reservation } from './entry.ts';
import { Popups } from './popups.ts';

export class Round {
  readonly game: Game;
  readonly level: number;
  readonly clicks: Click[] = [];
  readonly popups = new Popups();
  steady = true;
  private entry: Reservation;
  private readonly start: number;

  constructor(setup: Setup, entry: Reservation, start: number) {
    this.game = new Game(setup);
    this.level = setup.level;
    this.entry = entry;
    this.start = start;
  }

  get reservation(): Reservation {
    return this.entry;
  }

  elapsed(now: number): number {
    return now - this.start;
  }

  over(now: number): boolean {
    return this.elapsed(now) >= DURATION;
  }

  tick(now: number): void {
    this.popups.add(this.game.advance(this.elapsed(now)), now);
    this.popups.prune(now);
  }

  click(now: number, x: number, y: number): void {
    const click = { t: this.elapsed(now), x, y };
    this.clicks.push(click);
    this.popups.add(this.game.click(click), now);
  }

  changeLevel(level: number): void {
    this.game.level = level;
    this.steady = false;
    this.disqualify('difficulty changed during the round');
  }

  disqualify(reason: string): void {
    if (this.entry.run !== null) this.entry = { run: null, reason };
  }
}
