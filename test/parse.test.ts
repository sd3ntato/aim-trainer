import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DURATION } from '../src/game/constants.ts';
import { HttpError } from '../src/worker/http.ts';
import { clicks, layout } from '../src/worker/parse.ts';
import { SETUP } from './support.ts';

function rejected(action: () => unknown): void {
  assert.throws(action, (error: unknown) => error instanceof HttpError && error.status === 400);
}

test('valid clicks are accepted in order', () => {
  const input = [{ t: 10, x: 5, y: 5 }, { t: 10, x: 6, y: 6 }, { t: 900, x: 1439, y: 899 }];
  assert.deepEqual(clicks(input, SETUP), input);
});

test('clicks out of order, out of bounds or after the end are rejected', () => {
  rejected(() => clicks([{ t: 20, x: 1, y: 1 }, { t: 10, x: 1, y: 1 }], SETUP));
  rejected(() => clicks([{ t: 10, x: SETUP.width, y: 1 }], SETUP));
  rejected(() => clicks([{ t: DURATION, x: 1, y: 1 }], SETUP));
  rejected(() => clicks([{ t: Number.NaN, x: 1, y: 1 }], SETUP));
  rejected(() => clicks({ length: 1 }, SETUP));
  rejected(() => clicks(Array.from({ length: 1201 }, (_, t) => ({ t, x: 1, y: 1 })), SETUP));
});

test('layouts need a known level and a sensible window size', () => {
  assert.deepEqual(layout({ level: 1, width: 320, height: 320 }), { level: 1, width: 320, height: 320 });
  rejected(() => layout({ level: 11, width: 800, height: 600 }));
  rejected(() => layout({ level: 5, width: 100, height: 600 }));
  rejected(() => layout({ level: 5.5, width: 800, height: 600 }));
});
