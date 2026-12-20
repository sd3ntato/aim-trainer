import { DURATION } from './constants.ts';

const SPEEDUP = 1.15;
const NEUTRAL_LEVEL = 5;
const APPROACH_START = 1000;
const APPROACH_DROP = 450;
const INTERVAL_START = 750;
const INTERVAL_DROP = 400;

export interface Pace {
  readonly approach: number;
  readonly interval: number;
}

function slowdown(level: number): number {
  let factor = 1;
  for (let step = level; step < NEUTRAL_LEVEL; step++) factor *= SPEEDUP;
  for (let step = level; step > NEUTRAL_LEVEL; step--) factor /= SPEEDUP;
  return factor;
}

export function pace(time: number, level: number): Pace {
  const progress = time / DURATION;
  const factor = slowdown(level);
  return {
    approach: (APPROACH_START - APPROACH_DROP * progress) * factor,
    interval: (INTERVAL_START - INTERVAL_DROP * progress) * factor,
  };
}
