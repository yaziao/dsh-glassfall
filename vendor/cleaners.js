// Vector figures shared by both native helpers. Everything is a rounded polygon:
// c = colour, r = corner radius, p = [x, y, ...], s = [pivotX, pivotY, swing, phase].
// Figures face right, feet at (0, 0), y grows downwards, about 32 units tall.
const PI = Math.PI;
const shape = (c, r, p, s) => (s ? { c, r, p, s } : { c, r, p });
const dot = (c, r, x, y, s) => shape(c, r, [x, y], s);

const ink = 0x2b2d36, skin = 0xf6d3b0, white = 0xf7f9fc, blush = 0xf2a0a0, wood = 0x9a6b3f;

const legs = (c, x = 2.6, r = 1.7) => [
  shape(c, r, [-x, -6, -x, -r], [-x, -6, 0.5, 0]),
  shape(c, r, [x, -6, x, -r], [x, -6, 0.5, PI]),
];
const arm = (sleeve, hand) => [shape(sleeve, 1.6, [1, -12.5, 7, -10.5]), dot(hand, 1.6, 8.5, -10.5)];
const eyes = (y, x = 2.2, gap = 3.6, c = ink) => [dot(c, 0.85, x, y), dot(c, 0.85, x + gap, y)];

const swing = [8.5, -10.5, 0.16, 0];
const tools = {
  shovel: [
    shape(wood, 0.7, [5.5, -17, 13.5, -4.5], swing),
    shape(0x7fa3c4, 0.8, [11.6, -5.4, 15.2, -7.2, 19, -1, 14, -0.9], swing),
  ],
  broom: [
    shape(wood, 0.7, [5.5, -18, 12.8, -6.5], swing),
    shape(0xe3b04b, 0.6, [11.2, -6, 14.4, -7.6, 19, -0.8, 11.6, -0.6], swing),
    shape(0xb5482f, 0.6, [11.3, -5.4, 14.9, -7], swing),
  ],
  mop: [
    shape(wood, 0.7, [5.5, -18, 13, -5.5], swing),
    ...[11.2, 13.4, 15.6, 17.8].map((x, i) => shape(i % 2 ? 0xc9e2f2 : 0x9cc6e2, 1.2, [13, -5, x, -1.3], swing)),
  ],
};

// Upright animals share one body. Extra parts go behind or in front of it.
const animal = ({ fur, limb = fur, belly = white, behind = [], front = [] }) => [
  ...behind,
  ...legs(limb),
  shape(fur, 3, [-2.5, -11.5, 2.5, -11.5, 3.2, -7, -3.2, -7]),
  shape(belly, 1.8, [1.8, -10.5, 2.2, -7.5]),
  dot(fur, 7, 0.5, -20.5),
  ...front,
  ...arm(limb, limb),
];
const ears = (c, inner) => [
  shape(c, 0.8, [-5, -24, -4.6, -30, -0.6, -26.5]), shape(c, 0.8, [6, -24, 6.4, -30, 2, -26.5]),
  shape(inner, 0.3, [-3.9, -25.5, -3.9, -28.2, -2, -26.3]), shape(inner, 0.3, [5, -25.5, 5.5, -28.2, 3.4, -26.3]),
];

const figures = {
  monk: { bob: 1.2, tilt: 0, shapes: [
    ...legs(0x7b5130),
    shape(0xdb9a34, 1.4, [-3.4, -13.5, 3.4, -13.5, 5, -5.5, -5, -5.5]),
    shape(0xa65324, 0.8, [-3.6, -13, 4.4, -7]),
    dot(skin, 1.5, -5.4, -20), dot(skin, 6.8, 0.5, -20.8),
    ...[-1, 1.2, 3.4].map(x => dot(0xb98a68, 0.45, x, -25.6)),
    ...eyes(-20.4), dot(blush, 1, 0.9, -18), dot(blush, 1, 6, -18),
    ...arm(0xdb9a34, skin),
  ] },
  witch: { bob: 1.2, tilt: 0, shapes: [
    ...legs(0x3b3350),
    shape(0xe08a3c, 2, [-4.5, -21, -5, -14]),
    shape(0x6d4aa6, 1.4, [-2.8, -13.5, 2.8, -13.5, 6, -5, -6, -5]),
    dot(skin, 6.4, 0.5, -19.8), shape(0xe08a3c, 1.4, [-4.6, -23.2, 5.4, -23.6]),
    ...eyes(-19.4), dot(blush, 1, 0.9, -17), dot(blush, 1, 6, -17),
    shape(0x573a8c, 0.8, [-4, -25, 5, -25, -1, -33, -4.4, -33.5]),
    shape(0x573a8c, 1, [-8, -24.6, 9, -24.6]), shape(0xf2c14e, 0.7, [-3.4, -26.4, 4, -26.4]),
    ...arm(0x6d4aa6, skin),
  ] },
  astronaut: { bob: 3.5, tilt: 0.05, shapes: [
    shape(0xaab4c3, 1.6, [-6, -13, -4, -13, -4, -7, -6, -7]),
    ...legs(0xdfe5ee, 2.6, 2),
    shape(white, 2, [-2.6, -12.5, 2.6, -12.5, 3, -7, -3, -7]),
    dot(0xe4573d, 0.8, 0.8, -9), dot(0x4c91c9, 0.8, 3, -9),
    dot(white, 7.4, 0.3, -20.8),
    shape(0x24375c, 3, [0.6, -22, 4, -22, 4, -19.6, 0.6, -19.6]), shape(0x9fc4ea, 0.6, [4.2, -23.3, 5.4, -22]),
    ...arm(0xdfe5ee, 0xe4573d),
  ] },
  snowman: { bob: 2, tilt: 0.05, shapes: [
    dot(white, 7, 0, -7), dot(white, 5.8, 0.3, -18.5),
    dot(ink, 0.7, 2.6, -9), dot(ink, 0.7, 2.8, -5.8),
    shape(0xd6453d, 1.3, [-3.6, -13.6, 4.2, -13.6]), shape(0xd6453d, 1.1, [-3.4, -13.4, -7, -9.5], [-3.4, -13.4, 0.3, 0]),
    ...eyes(-19.6, 1.4, 3), shape(0xf08a2c, 0.4, [4.2, -18.4, 10, -17.2, 4.2, -16.8]),
    shape(0x3d4356, 0.8, [-3, -24.6, 3.4, -24.6, 3, -29, -2.6, -29]), shape(0x3d4356, 0.8, [-5.4, -23.6, 5.8, -23.6]),
    shape(0xd6453d, 0.6, [-3, -25.4, 3.4, -25.4]),
    shape(wood, 0.7, [4, -11.5, 8.5, -10.5]),
  ] },
  robot: { bob: 0.4, tilt: 0, shapes: [
    shape(0x7d8798, 0.5, [-3, -15, -3, -19.5]), dot(0xff6b57, 1.4, -3, -20.3),
    shape(0xdfe5ee, 3, [-7, -10, 5, -10, 7, -5, -9, -5]),
    shape(0x5c6679, 1, [-11, -3.6, 9.6, -3.6]),
    shape(0x24375c, 1.8, [0.4, -9.4, 5, -9.4, 5.6, -7, 0.4, -7]),
    ...eyes(-8.2, 1.6, 3, 0x6df0c2),
    dot(0x3d4356, 1.8, -6, -1.8), dot(0x3d4356, 1.8, 4, -1.8),
    shape(0x7d8798, 0.8, [9.5, -4, 13, -3.4, 17, -0.8, 11, -0.8]),
  ] },
  cat: { bob: 1.2, tilt: 0, shapes: animal({
    fur: 0xf0983e, belly: 0xffe9cf,
    behind: [[-4, -7, -9, -8.5], [-9, -8.5, -11, -13], [-11, -13, -9.5, -17]]
      .map(p => shape(0xf0983e, 1.3, p, [-4, -7, 0.22, 0])),
    front: [
      ...ears(0xf0983e, 0xf7b9a8),
      ...[-1, 1.4, 3.8].map(x => shape(0xc26a1e, 0.5, [x, -26.6, x, -24.4])),
      shape(0xc26a1e, 0.5, [-5.8, -20.6, -3.8, -20.4]), shape(0xc26a1e, 0.5, [-5.6, -18.4, -3.8, -18.4]),
      shape(0xffe9cf, 1.6, [2.6, -17, 5.2, -17]), ...eyes(-20.6), dot(0xd9705f, 0.7, 4, -18.2),
    ],
  }) },
  shiba: { bob: 1.2, tilt: 0, shapes: animal({
    fur: 0xd98e4a,
    behind: [[-3.5, -7.5, -8, -9], [-8, -9, -8.6, -13], [-8.6, -13, -5.6, -13.4]]
      .map(p => shape(0xd98e4a, 1.9, p, [-3.5, -7.5, 0.12, 0])),
    front: [
      ...ears(0xd98e4a, 0x7b4a2a),
      shape(white, 2.2, [1.4, -16.6, 5, -16.6]), dot(white, 0.8, 2, -23), dot(white, 0.8, 5.6, -23),
      ...eyes(-20.6), dot(ink, 1.1, 4.4, -18),
    ],
  }) },
  panda: { bob: 1, tilt: 0.09, shapes: animal({
    fur: white, limb: 0x343743,
    behind: [dot(0x343743, 2.6, -4.6, -26.2), dot(0x343743, 2.6, 5.4, -26.2)],
    front: [
      shape(0x343743, 1.7, [1.6, -20.8, 1.1, -19.8]), shape(0x343743, 1.7, [5.4, -20.8, 5.9, -19.8]),
      ...eyes(-20.6, 1.7, 3.8, white), dot(0x343743, 0.9, 3.6, -17.4),
    ],
  }) },
  penguin: { bob: 0.6, tilt: 0.14, shapes: [
    shape(0xf2a03d, 1.1, [-3, -1.2, 0, -1.2], [-2, -5, 0.35, 0]), shape(0xf2a03d, 1.1, [2, -1.2, 5, -1.2], [3, -5, 0.35, PI]),
    shape(0x34435e, 5.6, [-0.6, -19, 0.8, -19, 1.2, -8, -1.2, -8]),
    shape(white, 3.4, [2, -12.5, 2, -7.4]), shape(white, 2.6, [1.6, -19, 3.6, -19]),
    shape(0x34435e, 1.4, [-4.6, -14, -7.4, -8], [-4.6, -14, 0.3, 0]),
    ...eyes(-20, 1.6, 3.2), shape(0xf2a03d, 0.5, [3.4, -18.6, 9, -17.2, 3.4, -16.4]),
    shape(0x34435e, 1.5, [3, -12.5, 8.5, -10.5]),
  ] },
  frog: { bob: 7, tilt: 0.04, shapes: [
    shape(0x4f9a45, 1.7, [-4.5, -5, -6.5, -1.7], [-4, -5, 0.4, 0]), shape(0x4f9a45, 1.7, [3.5, -5, 5, -1.7], [3.5, -5, 0.4, 0]),
    shape(0x69b85a, 4, [-1.6, -9, 1.6, -9, 2, -6.6, -2, -6.6]), shape(0xe2f2b8, 2.2, [2.2, -8.6, 2.2, -6.4]),
    shape(0x69b85a, 5.2, [-2, -17, 3, -17]),
    dot(0x69b85a, 3, -1.8, -22.4), dot(0x69b85a, 3, 4.4, -22.4),
    dot(white, 2, -1.3, -22.6), dot(white, 2, 4.9, -22.6), dot(ink, 1, -0.8, -22.6), dot(ink, 1, 5.4, -22.6),
    shape(0x2f6b2c, 0.4, [0, -15.8, 3, -15]), shape(0x2f6b2c, 0.4, [3, -15, 6.2, -16]), dot(blush, 1, -2.4, -16.4),
    ...arm(0x69b85a, 0x69b85a),
  ] },
  whale: { bob: 1.8, tilt: 0.03, sprite: 'whale', height: 112 },
  whaleq: { bob: 2.1, tilt: 0.04, sprite: 'whaleq', height: 82 },
  whalewinter: { bob: 2.1, tilt: 0.04, sprite: 'whalewinter', height: 82 },
  liang: { bob: 1.1, tilt: 0, shapes: [
    ...legs(0x1c2433),
    shape(0x243044, 1.3, [-3.6, -13.8, 3.6, -13.8, 4.4, -5.4, -4.4, -5.4]),
    shape(0x1a2230, 0.55, [-0.7, -13.4, 0.7, -13.4, 0.7, -6, -0.7, -6]),
    shape(0x2c3a52, 0.7, [-3.4, -14.4, 3.4, -14.4, 2.4, -12, -2.4, -12]),
    dot(skin, 6.6, 0.5, -20.6),
    shape(0x1a1c22, 2.1, [-5.8, -22.6, -4.8, -27.4, 5.2, -27.6, 6.2, -22.2, 4.2, -24.4, -4.4, -24.2]),
    ...eyes(-20.4),
    ...arm(0x243044, skin),
  ] },
};

const tool = { snow: 'shovel', sakura: 'broom', leaves: 'broom', rain: 'mop' };

// The dark rim keeps white figures readable on light themes.
export function build(name, effect) {
  const figure = figures[name];
  if (figure.sprite) return { bob: figure.bob, tilt: figure.tilt, height: figure.height, sprite: figure.sprite };
  const { shapes, ...motion } = figure;
  const all = name === 'robot' ? shapes : [...shapes, ...tools[tool[effect]]];
  return { ...motion, shapes: [...all.map(s => ({ ...s, c: 0x3a3f4d, r: s.r + 0.6 })), ...all] };
}

export const names = Object.keys(figures);
export const piles = effect => effect in tool;
