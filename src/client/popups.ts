import type { Outcome } from '../game/target.ts';

export const POPUP_LIFETIME = 600;

export interface Popup extends Outcome {
  readonly born: number;
}

export class Popups {
  private live: Popup[] = [];

  get items(): readonly Popup[] {
    return this.live;
  }

  add(outcomes: readonly Outcome[], now: number): void {
    this.live.push(...outcomes.map(outcome => ({ ...outcome, born: now })));
  }

  prune(now: number): void {
    this.live = this.live.filter(popup => now - popup.born < POPUP_LIFETIME);
  }
}
