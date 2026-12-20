import { element } from './dom.ts';

const LEVEL_KEY = 'aim-level';
const FIRST_VISIT_LEVEL = '5';
const slider = element('level', HTMLInputElement);
const output = element('levelOut', HTMLSpanElement);

function bestKey(level: number): string {
  return `aim-best-${String(level)}`;
}

function sync(): void {
  output.textContent = slider.value;
  localStorage.setItem(LEVEL_KEY, slider.value);
}

export function currentLevel(): number {
  return Number(slider.value);
}

export function best(level: number): number {
  return Number(localStorage.getItem(bestKey(level)) ?? 0);
}

export function recordBest(level: number, score: number): void {
  if (score > best(level)) localStorage.setItem(bestKey(level), String(score));
}

export function setupLevel(changed: (level: number) => void): void {
  slider.value = localStorage.getItem(LEVEL_KEY) ?? FIRST_VISIT_LEVEL;
  sync();
  slider.addEventListener('input', () => {
    sync();
    changed(currentLevel());
  });
}
