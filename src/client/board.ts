import type { Entry } from '../protocol.ts';
import { leaderboard } from './api.ts';
import { element } from './dom.ts';

const panel = element('board', HTMLElement);
const ranks = element('ranks', HTMLOListElement);

function row(entry: Entry): HTMLLIElement {
  const item = document.createElement('li');
  const name = document.createElement('span');
  const score = document.createElement('span');
  name.textContent = entry.nickname;
  score.textContent = `${String(entry.score)} · lv ${String(entry.level)} · ${String(entry.accuracy)}%`;
  item.append(name, score);
  return item;
}

export function showBoard(visible: boolean): void {
  panel.hidden = !visible;
}

export async function loadBoard(): Promise<void> {
  const { entries } = await leaderboard();
  ranks.replaceChildren(...entries.map(row));
  ranks.dataset.empty = String(entries.length === 0);
}
