import { element } from './dom.ts';

const note = element('note', HTMLSpanElement);

export function report(error: unknown): void {
  console.error(error);
  note.textContent = error instanceof Error ? error.message : String(error);
}

export function clearReport(): void {
  note.textContent = '';
}
