import { COMBO_STEP, GRADES, type Grade } from './constants.ts';
import { closesAt, type Outcome, type Point, type Target } from './target.ts';

export interface Summary {
  readonly score: number;
  readonly combo: number;
  readonly maxCombo: number;
  readonly hits: number;
  readonly misses: number;
  readonly accuracy: number;
  readonly meanOffset: number;
  readonly meanSpread: number;
}

const MISS = 'miss';

function grade(offset: number): Grade {
  const found = GRADES.find(candidate => Math.abs(offset) <= candidate.limit);
  if (found === undefined) throw new Error(`no grade for offset ${String(offset)}`);
  return found;
}

function mean(values: readonly number[]): number {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

export class Tally {
  private score = 0;
  private combo = 0;
  private maxCombo = 0;
  private misses = 0;
  private readonly offsets: number[] = [];

  hit(target: Target, time: number): Outcome {
    const offset = time - closesAt(target);
    const { label, points } = grade(offset);
    this.combo++;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.offsets.push(offset);
    this.score += points * (1 + Math.floor(this.combo / COMBO_STEP));
    return { x: target.x, y: target.y, label };
  }

  miss(point: Point): Outcome {
    this.misses++;
    this.combo = 0;
    return { x: point.x, y: point.y, label: MISS };
  }

  summary(): Summary {
    const hits = this.offsets.length;
    const attempts = hits + this.misses;
    const accuracy = attempts ? Math.round((100 * hits) / attempts) : 100;
    const { score, combo, maxCombo, misses } = this;
    return { score, combo, maxCombo, hits, misses, accuracy, meanOffset: mean(this.offsets), meanSpread: mean(this.offsets.map(Math.abs)) };
  }
}
