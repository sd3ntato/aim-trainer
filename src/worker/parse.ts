import { DURATION, MAX_LEVEL, MIN_LEVEL } from '../game/constants.ts';
import type { Click } from '../game/game.ts';
import type { Layout } from '../game/target.ts';
import { HttpError } from './http.ts';

const MIN_SIDE = 320;
const MAX_WIDTH = 7680;
const MAX_HEIGHT = 4320;
const MAX_CLICKS = 1200;
const MAX_TEXT = 4096;

export function fields(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new HttpError(400, 'expected an object');
  return value as Record<string, unknown>;
}

export function integer(value: unknown, min: number, max: number, name: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) throw new HttpError(400, `invalid ${name}`);
  return value;
}

function below(value: unknown, min: number, limit: number, name: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value >= limit) throw new HttpError(400, `invalid ${name}`);
  return value;
}

export function text(value: unknown, pattern: RegExp, name: string): string {
  if (typeof value !== 'string' || value.length > MAX_TEXT || !pattern.test(value)) throw new HttpError(400, `invalid ${name}`);
  return value;
}

export function level(value: unknown): number {
  return integer(value, MIN_LEVEL, MAX_LEVEL, 'level');
}

export function layout(value: unknown): Layout {
  const body = fields(value);
  return {
    level: level(body.level),
    width: integer(body.width, MIN_SIDE, MAX_WIDTH, 'width'),
    height: integer(body.height, MIN_SIDE, MAX_HEIGHT, 'height'),
  };
}

export function clicks(value: unknown, bounds: Layout): Click[] {
  if (!Array.isArray(value) || value.length > MAX_CLICKS) throw new HttpError(400, 'invalid clicks');
  let previous = 0;
  return value.map((item: unknown) => {
    const click = fields(item);
    previous = below(click.t, previous, DURATION, 'click time');
    return { t: previous, x: below(click.x, 0, bounds.width, 'click x'), y: below(click.y, 0, bounds.height, 'click y') };
  });
}
