import { setupAccount } from './account.ts';
import { app, begin, finish } from './app.ts';
import { loadBoard } from './board.ts';
import { canvas, ctx, resize, view } from './canvas.ts';
import { unrankedReason } from './entry.ts';
import { best, setupLevel } from './level.ts';
import { report } from './report.ts';
import { drawEnd, drawMenu, drawPlay } from './screens.ts';

const RESTART_DELAY = 800;
const BUTTONS = [0, 2];

function frame(): void {
  const now = performance.now();
  const { stage, round } = app;
  ctx.clearRect(0, 0, view.width, view.height);
  if (stage === 'play' && round !== null) {
    round.tick(now);
    if (round.over(now)) finish(round).catch(report);
    else drawPlay(round, round.elapsed(now), now);
  }
  if (stage === 'end' && round !== null) drawEnd(round.game.summary(), best(round.level), round.level, app.status);
  if (stage === 'menu' || stage === 'starting') drawMenu(unrankedReason() ?? '');
  requestAnimationFrame(frame);
}

canvas.addEventListener('contextmenu', event => { event.preventDefault(); });

canvas.addEventListener('mousedown', event => {
  event.preventDefault();
  const now = performance.now();
  const { stage, round } = app;
  if (!BUTTONS.includes(event.button)) return;
  if (stage === 'play' && round !== null && !round.over(now)) round.click(now, event.clientX, event.clientY);
  if ((stage === 'menu' || stage === 'end') && now - app.endedAt > RESTART_DELAY) begin().catch(report);
});

addEventListener('resize', () => {
  resize();
  if (app.stage === 'play') app.round?.disqualify('window resized during the round');
});

setupLevel(level => {
  if (app.stage === 'play') app.round?.changeLevel(level);
});
resize();
loadBoard().catch(report);
setupAccount().catch(report);
requestAnimationFrame(frame);
