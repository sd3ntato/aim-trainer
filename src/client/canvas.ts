import { element } from './dom.ts';

export const INK = '#111';
export const MUTED = '#aaa';
export const BACKGROUND = getComputedStyle(document.body).backgroundColor;

export interface View {
  width: number;
  height: number;
}

export const canvas = element('c', HTMLCanvasElement);
export const view: View = { width: 0, height: 0 };
const context = canvas.getContext('2d');
if (context === null) throw new Error('2d canvas is not supported');
export const ctx = context;

export function resize(): void {
  const ratio = devicePixelRatio;
  view.width = innerWidth;
  view.height = innerHeight;
  canvas.width = view.width * ratio;
  canvas.height = view.height * ratio;
  canvas.style.width = `${String(view.width)}px`;
  canvas.style.height = `${String(view.height)}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

export function text(value: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign): void {
  ctx.font = `300 ${String(size)}px system-ui, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

export function circle(x: number, y: number, radius: number, stroke: string, width: number, fill: string | null): void {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  if (fill !== null) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}
