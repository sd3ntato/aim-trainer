import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DURATION } from '../src/game/constants.ts';
import { Game } from '../src/game/game.ts';
import { replay } from '../src/game/replay.ts';
import { deadline } from '../src/game/target.ts';
import { frameByFrame, perfectClicks, schedule, SETUP } from './support.ts';

test('the same seed always produces the same targets', () => {
  assert.deepEqual(schedule(SETUP), schedule(SETUP));
  assert.notDeepEqual(schedule(SETUP), schedule({ ...SETUP, seed: SETUP.seed + 1 }));
});

test('a perfect player hits every target that closes in time', () => {
  const clicks = perfectClicks(SETUP);
  const summary = replay(SETUP, clicks);
  assert.equal(summary.hits, clicks.length);
  assert.equal(summary.accuracy, 100);
  assert.equal(summary.meanSpread, 0);
});

test('replaying the clicks gives the same result as playing frame by frame', () => {
  const setup = { ...SETUP, level: 9 };
  const clicks = perfectClicks(setup).filter((_, index) => index % 3 !== 0);
  assert.deepEqual(replay(setup, clicks), frameByFrame(setup, clicks).summary());
});

test('a round without clicks scores nothing and misses every expired target', () => {
  const summary = replay(SETUP, []);
  assert.equal(summary.score, 0);
  assert.equal(summary.misses, schedule(SETUP).filter(target => deadline(target) < DURATION).length);
});

test('time cannot go backwards', () => {
  const game = new Game(SETUP);
  game.advance(1000);
  assert.throws(() => game.advance(999), /backwards/);
});
