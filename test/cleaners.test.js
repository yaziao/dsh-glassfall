import test from 'node:test';
import assert from 'node:assert/strict';
import { build, names } from '../vendor/cleaners.js';

test('fourteen cleaners are available', () => {
  assert.equal(names.length, 14);
  assert.ok(names.includes('whale'));
  assert.ok(names.includes('whaleq'));
  assert.ok(names.includes('whalewinter'));
  assert.ok(names.includes('liang'));
});

test('whale cleaners build as sprites', () => {
  for (const name of ['whale', 'whaleq', 'whalewinter']) {
    const figure = build(name, 'snow');
    assert.equal(figure.sprite, name);
    assert.ok(figure.height > 40);
    assert.equal(figure.shapes, undefined);
  }
});

test('liang still builds as a polygon figure', () => {
  assert.ok(build('liang', 'snow').shapes.length > 8);
});

test('cat snow figure starts with a dark rim', () => {
  const figure = build('cat', 'snow');
  assert.equal(figure.shapes[0].c, 0x3a3f4d);
});
