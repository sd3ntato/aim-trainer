import { LATE, RADIUS } from './constants.ts';

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Outcome extends Point {
  readonly label: string;
}

export interface Target extends Point {
  readonly born: number;
  readonly approach: number;
}

export interface Layout {
  readonly level: number;
  readonly width: number;
  readonly height: number;
}

export interface Setup extends Layout {
  readonly seed: number;
}

export function closesAt(target: Target): number {
  return target.born + target.approach;
}

export function deadline(target: Target): number {
  return closesAt(target) + LATE;
}

export function within(a: Point, b: Point, distance: number): boolean {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy <= distance * distance;
}

export function contains(target: Target, point: Point): boolean {
  return within(target, point, RADIUS);
}
