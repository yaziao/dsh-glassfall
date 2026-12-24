import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults } from '../src/settings.js';
import { advance, createClock, reset } from '../src/clock.js';

const defaultsWithSnow = { ...defaults, effect: 'snow' };

test('default pile fills in 10 minutes', () => {
  const clock = createClock();
  advance(clock, 600, defaultsWithSnow);
  assert.equal(Math.floor(clock.progress), 1);
});

test('sweep takes about 20 seconds', () => {
  const clock = createClock();
  clock.progress = 1;
  advance(clock, 20, defaultsWithSnow);
  assert.equal(Math.floor(clock.progress), 2);
});

test('reset clears pile progress', () => {
  const clock = createClock();
  clock.progress = 0.7;
  clock.peak = 0.4;
  reset(clock);
  assert.equal(clock.progress, 0);
  assert.equal(clock.peak, 1);
});
