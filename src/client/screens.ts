import { DURATION, RADIUS } from '../game/constants.ts';
import type { Summary } from '../game/tally.ts';
import { BACKGROUND, circle, ctx, INK, MUTED, text, view } from './canvas.ts';
import { POPUP_LIFETIME } from './popups.ts';
import type { Round } from './round.ts';

const FADE_IN = 150;

export function drawPlay(round: Round, elapsed: number, now: number): void {
  for (const target of [...round.game.targets].reverse()) {
    const closing = Math.max(0, 1 - (elapsed - target.born) / target.approach);
    ctx.globalAlpha = Math.min(1, (elapsed - target.born) / FADE_IN);
    circle(target.x, target.y, RADIUS, INK, 1.5, BACKGROUND);
    circle(target.x, target.y, RADIUS * (1 + 2 * closing), MUTED, 1, null);
  }
  for (const popup of round.popups.items) {
    const age = now - popup.born;
    ctx.globalAlpha = 1 - age / POPUP_LIFETIME;
    text(popup.label, popup.x, popup.y - age / 20, 13, MUTED, 'center');
  }
  ctx.globalAlpha = 1;
  const { score, combo, accuracy } = round.game.summary();
  text(String(score), 24, 28, 14, MUTED, 'left');
  text(String(Math.ceil((DURATION - elapsed) / 1000)), view.width / 2, 28, 14, MUTED, 'center');
  text(`${String(combo)}x`, 24, view.height - 28, 14, MUTED, 'left');
  text(`${String(accuracy)}%`, view.width - 24, view.height - 28, 14, MUTED, 'right');
}

export function drawEnd(summary: Summary, best: number, level: number, status: string): void {
  const late = Math.round(summary.meanOffset);
  const lines = [
    `score ${String(summary.score)}  ·  best ${String(best)}  ·  level ${String(level)}`,
    `accuracy ${String(summary.accuracy)}%  ·  max combo ${String(summary.maxCombo)}x`,
    `average offset ${String(Math.round(summary.meanSpread))} ms  ·  ${String(Math.abs(late))} ms ${late < 0 ? 'early' : 'late'}`,
    status,
  ];
  text(String(summary.score), view.width / 2, view.height / 2 - 90, 40, INK, 'center');
  lines.forEach((line, index) => { text(line, view.width / 2, view.height / 2 - 20 + index * 28, 14, MUTED, 'center'); });
  text('click to restart', view.width / 2, view.height / 2 + 120, 12, MUTED, 'center');
}

export function drawMenu(hint: string): void {
  text('aim trainer', view.width / 2, view.height / 2 - 40, 40, INK, 'center');
  text('for league of legends players', view.width / 2, view.height / 2, 14, MUTED, 'center');
  text('right or left click the circle when the ring touches it', view.width / 2, view.height / 2 + 24, 14, MUTED, 'center');
  text('click to start', view.width / 2, view.height / 2 + 50, 12, MUTED, 'center');
  text(hint, view.width / 2, view.height / 2 + 74, 12, MUTED, 'center');
}
