export const defaults = {
  effect: 'off',
  density: 1,
  speed: 1,
  opacity: 0.55,
  pile: true,
  cleanEvery: 10,
  cleaner: 'random',
};

const EFFECTS = ['off', 'snow', 'sakura', 'rain', 'leaves', 'fireflies', 'meteor', 'dandelion'];
const CLEANERS = ['random', 'monk', 'witch', 'astronaut', 'snowman', 'robot', 'cat', 'shiba', 'panda', 'penguin', 'frog', 'whale', 'whaleq', 'whalewinter', 'liang', 'none'];
const PILE_EFFECTS = new Set(['snow', 'sakura', 'rain', 'leaves']);

const inRange = (value, low, high) => typeof value === 'number' && Number.isFinite(value) && value >= low && value <= high;

export function piles(effect) {
  return PILE_EFFECTS.has(effect);
}

export function normalize(input) {
  if (input == null || typeof input !== 'object') return null;
  const next = { ...defaults, ...input };
  if (!EFFECTS.includes(next.effect) || !CLEANERS.includes(next.cleaner)) return null;
  if (!inRange(next.density, 0.1, 3) || !inRange(next.speed, 0.1, 3)) return null;
  if (!inRange(next.opacity, 0, 1) || !inRange(next.cleanEvery, 1, 60)) return null;
  if (typeof next.pile !== 'boolean') return null;
  return {
    effect: next.effect,
    density: next.density,
    speed: next.speed,
    opacity: next.opacity,
    pile: next.pile,
    cleanEvery: next.cleanEvery,
    cleaner: next.cleaner,
  };
}
