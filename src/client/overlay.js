import { createElement as h, useEffect, useRef } from 'react';
import { advance, createClock, reset } from '../clock.js';
import { paint } from '../paint.js';
import { piles } from '../settings.js';
import { readSettings, subscribe } from '../store.js';
import { build, names } from '../../vendor/cleaners.js';
import whale from '../../vendor/sprites/whale.png';
import whaleq from '../../vendor/sprites/whaleq.png';
import whalewinter from '../../vendor/sprites/whalewinter.png';

const clock = createClock();
let time = 0;
let last = null;
let order = names.slice();
const images = Object.fromEntries(Object.entries({ whale, whaleq, whalewinter }).map(([name, src]) => {
  const img = new Image();
  img.src = src;
  return [name, img];
}));

function shuffle() {
  order = names.map(name => [Math.random(), name]).sort((a, b) => a[0] - b[0]).map(pair => pair[1]);
}

function figuresFor(settings) {
  if (!settings.pile || !piles(settings.effect) || settings.cleaner === 'none') return [];
  const cast = settings.cleaner === 'random' ? order : [settings.cleaner];
  return cast.map(name => {
    const figure = build(name, settings.effect);
    if (figure.sprite) figure.image = images[figure.sprite];
    return figure;
  });
}

function applySettings(settings) {
  if (last?.effect !== settings.effect) {
    reset(clock);
    shuffle();
  } else if (settings.pile && piles(settings.effect) && settings.cleaner !== last.cleaner
      && settings.cleaner !== 'none' && Math.floor(clock.progress) % 2 === 0) {
    clock.peak = clock.progress % 1;
    clock.progress = Math.floor(clock.progress) + 1;
  }
  last = settings;
}

function isLight() {
  return !document.body?.hasAttribute('data-ds-dark-theme');
}

export function Overlay() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const parent = canvas?.parentElement;
    if (parent) parent.style.pointerEvents = 'none';
    const ctx = canvas.getContext('2d');
    let frame = 0;
    let prev = performance.now();
    let settings = readSettings();
    applySettings(settings);
    const stop = subscribe(next => {
      settings = next;
      applySettings(settings);
    });

    const resize = () => {
      const scale = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    };

    const tick = now => {
      frame = 0;
      if (document.hidden) return;
      const dt = Math.min(0.1, (now - prev) / 1000);
      prev = now;
      const active = settings.effect !== 'off' && settings.opacity > 0;
      canvas.style.display = active ? 'block' : 'none';
      if (active) {
        time += dt * settings.speed;
        if (settings.pile && piles(settings.effect)) advance(clock, dt, settings);
        resize();
        paint(ctx, canvas.clientWidth, canvas.clientHeight, time, {
          ...settings,
          light: isLight(),
          figures: figuresFor(settings),
        }, clock);
      }
      frame = requestAnimationFrame(tick);
    };

    const onVis = () => {
      if (document.hidden) {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        return;
      }
      prev = performance.now();
      if (!frame) frame = requestAnimationFrame(tick);
    };

    resize();
    frame = requestAnimationFrame(tick);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', resize);
    return () => {
      stop();
      if (frame) cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return h('canvas', {
    ref,
    'aria-hidden': true,
    style: {
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
    },
  });
}
