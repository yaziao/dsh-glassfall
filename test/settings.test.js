import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults, normalize, piles } from '../src/settings.js';

test('defaults stay off', () => {
  assert.equal(defaults.effect, 'off');
  assert.equal(defaults.opacity, 0.55);
});

test('normalize rejects bad ranges and names', () => {
  assert.equal(normalize({ ...defaults, density: 0 }), null);
  assert.equal(normalize({ ...defaults, effect: 'hail' }), null);
  assert.equal(normalize({ ...defaults, cleaner: 'dragon' }), null);
  assert.equal(normalize({ ...defaults, cleaner: 'whale' }).cleaner, 'whale');
  assert.equal(normalize({ ...defaults, cleaner: 'whaleq' }).cleaner, 'whaleq');
  assert.equal(normalize({ ...defaults, cleaner: 'whalewinter' }).cleaner, 'whalewinter');
  assert.equal(normalize({ ...defaults, cleaner: 'liang' }).cleaner, 'liang');
});

test('only four scenes pile', () => {
  assert.equal(piles('snow'), true);
  assert.equal(piles('fireflies'), false);
});
