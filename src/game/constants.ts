export const DURATION = 60000;
export const RADIUS = 38;
export const LATE = 180;
export const MIN_LEVEL = 1;
export const MAX_LEVEL = 10;
export const COMBO_STEP = 10;

export interface Grade {
  readonly limit: number;
  readonly label: string;
  readonly points: number;
}

export const GRADES: readonly Grade[] = [
  { limit: 50, label: 'perfect', points: 100 },
  { limit: 120, label: 'good', points: 50 },
  { limit: Infinity, label: 'ok', points: 20 },
];
