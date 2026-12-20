import { DURATION, RADIUS } from './constants.ts';
import { pace } from './pace.ts';
import type { Random } from './rng.ts';
import { deadline, within, type Layout, type Point, type Target } from './target.ts';

const MARGIN_SIDE = 40;
const MARGIN_TOP = 80;
const MARGIN_BOTTOM = 60;
const ATTEMPTS = 15;
const SPACING = 3 * RADIUS;

export class Spawner {
  level: number;
  private next = 0;
  private recent: Target[] = [];
  private readonly random: Random;
  private readonly layout: Layout;

  constructor(random: Random, layout: Layout) {
    this.random = random;
    this.layout = layout;
    this.level = layout.level;
  }

  due(time: number): boolean {
    return this.next <= time && this.next < DURATION;
  }

  spawn(): Target {
    const born = this.next;
    const { approach, interval } = pace(born, this.level);
    this.next = born + interval;
    this.recent = this.recent.filter(target => deadline(target) >= born);
    const target = { ...this.place(), born, approach };
    this.recent.push(target);
    return target;
  }

  private place(): Point {
    let point = this.candidate();
    for (let attempt = 1; attempt < ATTEMPTS && this.crowded(point); attempt++) point = this.candidate();
    return point;
  }

  private candidate(): Point {
    const { width, height } = this.layout;
    return {
      x: RADIUS + MARGIN_SIDE + this.random() * (width - 2 * (RADIUS + MARGIN_SIDE)),
      y: RADIUS + MARGIN_TOP + this.random() * (height - 2 * RADIUS - MARGIN_TOP - MARGIN_BOTTOM),
    };
  }

  private crowded(point: Point): boolean {
    return this.recent.some(target => within(target, point, SPACING));
  }
}
