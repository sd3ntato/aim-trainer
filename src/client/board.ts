import type { Entry } from '../protocol.ts';
import { leaderboard } from './api.ts';
import { element } from './dom.ts';

const panel = element('board', HTMLElement);
const title = element('boardTitle', HTMLHeadingElement);
const ranks = element('ranks', HTMLOListElement);
let latest = 0;

function row(entry: Entry): HTMLLIElement {
  const item = document.createElement('li');
  const name = document.createElement('span');
  const score = document.createElement('span');
  name.textContent = entry.nickname;
  score.textContent = `${String(entry.score)} · ${String(entry.accuracy)}%`;
  item.append(name, score);
  return item;
}

export function showBoard(visible: boolean): void {
  panel.hidden = !visible;
}

export async function loadBoard(level: number): Promise<void> {
  const ticket = ++latest;
  const { entries } = await leaderboard(level);
  if (ticket !== latest) return;
  title.textContent = `leaderboard · level ${String(level)}`;
  ranks.replaceChildren(...entries.map(row));
  ranks.dataset.empty = String(entries.length === 0);
}
