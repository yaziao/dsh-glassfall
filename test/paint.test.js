import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults } from '../src/settings.js';
import { createClock } from '../src/clock.js';
import { paint, particleCount, partShift, walkPose } from '../src/paint.js';

function mockCtx() {
  const noop = () => {};
  return {
    canvas: { width: 800, height: 600 },
    save: noop, restore: noop, beginPath: noop, closePath: noop, clip: noop,
    fill: noop, stroke: noop, arc: noop, ellipse: noop, moveTo: noop, lineTo: noop,
    rect: noop, fillRect: noop, clearRect: noop, translate: noop, scale: noop,
    rotate: noop, setTransform: noop, quadraticCurveTo: noop, bezierCurveTo: noop,
    set fillStyle(_v) {}, set strokeStyle(_v) {}, set globalAlpha(_v) {},
    set lineWidth(_v) {}, set lineCap(_v) {}, set lineJoin(_v) {},
    drawImage: noop,
  };
}

test('snow count at 800x600 density 1 is 75', () => {
  assert.equal(particleCount(800, 600, { ...defaults, effect: 'snow', density: 1 }), 75);
});

for (const effect of ['snow', 'sakura', 'rain', 'leaves', 'fireflies', 'meteor', 'dandelion']) {
  test(`${effect} paints without throwing`, () => {
    paint(mockCtx(), 800, 600, 1.2, { ...defaults, effect, light: false }, createClock());
  });
}

test('unknown effect draws no particles', () => {
  assert.equal(particleCount(800, 600, { ...defaults, effect: 'hail' }), 0);
});

test('walk pose plants, rises, and leans with the stride', () => {
  const plant = walkPose(0, 2);
  const pass = walkPose(Math.PI / 2, 2);
  const next = walkPose(Math.PI, 2);
  assert.equal(plant.lift, 0);
  assert.ok(plant.scaleY < 1);
  assert.ok(pass.lift > plant.lift);
  assert.equal(pass.scaleY, 1);
  assert.ok(pass.lean > plant.lean);
  assert.equal(next.lift, 0);
  assert.ok(plant.shadow > pass.shadow);
  assert.notEqual(Math.sign(walkPose(0.4, 2).sway), Math.sign(walkPose(0.4 + Math.PI, 2).sway));
});

test('sprite parts lag the stride and feet take turns', () => {
  const tailA = partShift('whale', 0.08, 0.58, 0.2, 112, 8);
  const tailB = partShift('whale', 0.08, 0.58, 0.2 + Math.PI, 112, 8);
  assert.notEqual(tailA.x, tailB.x);
  const hair = partShift('whale', 0.18, 0.32, Math.PI / 2, 112, 8);
  const body = partShift('whale', 0.62, 0.42, Math.PI / 2, 112, 8);
  assert.ok(Math.hypot(hair.x, hair.y) > Math.hypot(body.x, body.y));
  const front = partShift('whaleq', 0.7, 0.96, Math.PI / 2, 82, 8);
  const back = partShift('whaleq', 0.45, 0.96, Math.PI / 2, 82, 8);
  assert.ok(front.y < -1);
  assert.equal(back.y, 0);
  const planted = partShift('whaleq', 0.7, 0.96, Math.PI * 1.5, 82, 8);
  const reach = partShift('whaleq', 0.7, 0.96, Math.PI, 82, 8);
  assert.equal(planted.y, 0);
  assert.ok(reach.x > planted.x);
});
