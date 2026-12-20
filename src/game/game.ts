import { DURATION } from './constants.ts';
import { mulberry32 } from './rng.ts';
import { Spawner } from './spawner.ts';
import { Tally, type Summary } from './tally.ts';
import { contains, deadline, type Outcome, type Point, type Setup, type Target } from './target.ts';

export interface Click extends Point {
  readonly t: number;
}

export class Game {
  private live: Target[] = [];
  private time = 0;
  private readonly tally = new Tally();
  private readonly spawner: Spawner;

  constructor(setup: Setup) {
    this.spawner = new Spawner(mulberry32(setup.seed), setup);
  }

  set level(level: number) {
    this.spawner.level = level;
  }

  get targets(): readonly Target[] {
    return this.live;
  }

  summary(): Summary {
    return this.tally.summary();
  }

  advance(time: number): Outcome[] {
    if (time < this.time) throw new Error(`game time went backwards: ${String(time)} < ${String(this.time)}`);
    this.time = Math.min(time, DURATION);
    while (this.spawner.due(this.time)) this.live.push(this.spawner.spawn());
    const expired = this.live.filter(target => deadline(target) < this.time);
    this.live = this.live.filter(target => !expired.includes(target));
    return expired.map(target => this.tally.miss(target));
  }

  click(click: Click): Outcome[] {
    if (click.t >= DURATION) throw new Error(`click after the end of the game: ${String(click.t)}`);
    const expired = this.advance(click.t);
    const target = this.live.find(candidate => contains(candidate, click));
    if (target === undefined) return [...expired, this.tally.miss(click)];
    this.live = this.live.filter(candidate => candidate !== target);
    return [...expired, this.tally.hit(target, click.t)];
  }
}
