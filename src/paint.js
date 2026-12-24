import { piles } from './settings.js';

const RATES = {
  snow: 155, rain: 135, sakura: 42, leaves: 30, fireflies: 45, meteor: 110, dandelion: 24,
};

const particles = Array.from({ length: 480 }, (_, i) => {
  const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  const a = n - Math.floor(n);
  const b = Math.sin(i * 39.346 + 11.13) * 23421.631;
  const c = Math.sin(i * 17.17 + 3.7) * 19283.172;
  const d = Math.sin(i * 9.21 + 5.5) * 39281.331;
  return {
    x: a,
    y: b - Math.floor(b),
    depth: c - Math.floor(c),
    phase: (d - Math.floor(d)) * 2 * Math.PI,
  };
});

const maple = [0, -1, 0.22, -0.5, 0.55, -0.68, 0.5, -0.3, 1, -0.2, 0.62, 0.12, 0.7, 0.45, 0.2, 0.38, 0.06, 0.5, 0.06, 1,
  -0.06, 1, -0.06, 0.5, -0.2, 0.38, -0.7, 0.45, -0.62, 0.12, -1, -0.2, -0.5, -0.3, -0.55, -0.68, -0.22, -0.5];
const ginkgo = [0.05, 0.35, 0.95, -0.35, 0.7, -0.75, 0.2, -0.85, 0, -0.55, -0.2, -0.85, -0.7, -0.75, -0.95, -0.35,
  -0.05, 0.35, -0.05, 1, 0.05, 1];

const hex = color => `#${color.toString(16).padStart(6, '0')}`;
const fraction = n => {
  const v = Math.sin(n) * 43758.5453;
  return v - Math.floor(v);
};

export function particleCount(width, height, settings) {
  const rate = RATES[settings.effect];
  if (!rate) return 0;
  return Math.min(particles.length, Math.ceil(width * height * rate * settings.density / 1e6));
}

export function walkPose(stride, bob = 2) {
  const swing = Math.sin(stride);
  const rise = Math.abs(swing) < 1e-12 ? 0 : Math.abs(swing);
  return {
    lift: rise * bob * 2.2,
    lean: 0.05 + rise * 0.03,
    sway: swing * 1.5,
    scaleX: 1 + (1 - rise) * 0.03,
    scaleY: 1 - (1 - rise) * 0.045,
    shadow: 1 - rise * 0.3,
  };
}

const TAIL = {
  whale: [0.3, 0.48, 0.7],
  whaleq: [0.34, 0.54, 0.84],
  whalewinter: [0.3, 0.52, 0.9],
};

function fade(t, a, b, edge) {
  if (t <= a - edge || t >= b + edge) return 0;
  if (t < a) return (t - (a - edge)) / edge;
  if (t > b) return (b + edge - t) / edge;
  return 1;
}

function footStep(stride, travel, lift) {
  const turn = ((stride / Math.PI) % 2 + 2) % 2;
  if (turn < 1) {
    const swing = Math.sin(turn * Math.PI);
    return { x: -travel / 2 + turn * travel, y: -lift * swing };
  }
  return { x: travel / 2 - (turn - 1) * travel, y: 0 };
}

export function partShift(kind, u, v, stride, height, travel = 0) {
  const unit = height / 112;
  const [tailU, tailTop, tailBot] = TAIL[kind] ?? TAIL.whale;
  const hair = Math.max(0, 0.5 - u) / 0.5 * fade(v, 0.12, 0.5, 0.08);
  const tail = Math.max(0, tailU - u) / tailU * fade(v, tailTop, tailBot, 0.06);
  const hem = fade(v, 0.68, 0.86, 0.05) * fade(u, 0.28, 0.92, 0.08);
  const head = fade(u, 0.42, 0.95, 0.08) * fade(v, 0, 0.3, 0.06);
  const foot = fade(v, 0.86, 1, 0.04) * fade(u, 0.38, 1, 0.05);
  const front = u >= 0.56;
  const step = footStep(stride + (front ? 0 : Math.PI), travel, height * 0.045);
  const reach = Math.min(1, Math.max(0, (v - 0.84) / 0.12));
  return {
    x: (Math.sin(stride - 0.5) * 3.4 * hair
      + Math.sin(stride - 0.95) * 7.5 * tail
      + Math.sin(stride - 0.35) * 2.2 * hem
      - Math.sin(stride) * 1.1 * head
      + step.x * foot * reach) * unit,
    y: (Math.sin(stride - 0.75) * 1.6 * hair
      + Math.cos(stride - 0.95) * 3.2 * tail
      + Math.abs(Math.sin(stride)) * 1.4 * head) * unit
      + step.y * foot * reach,
  };
}

function sample(data, width, height, x, y) {
  if (x < 0 || y < 0 || x >= width - 1 || y >= height - 1) return null;
  const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0;
  const i = (y0 * width + x0) * 4;
  const j = i + width * 4;
  const out = [0, 0, 0, 0];
  for (let k = 0; k < 4; k++) {
    out[k] = data[i + k] * (1 - fx) * (1 - fy) + data[i + 4 + k] * fx * (1 - fy)
      + data[j + k] * (1 - fx) * fy + data[j + 4 + k] * fx * fy;
  }
  return out;
}

function drawWalker(ctx, img, kind, width, height, stride, travel) {
  if (typeof document === 'undefined') {
    ctx.drawImage(img, -width / 2, -height, width, height);
    return;
  }
  if (!img.pixels) {
    const source = document.createElement('canvas');
    source.width = img.naturalWidth;
    source.height = img.naturalHeight;
    const brush = source.getContext('2d');
    brush.drawImage(img, 0, 0);
    img.pixels = brush.getImageData(0, 0, source.width, source.height);
  }
  const dpr = Math.max(1, ctx.getTransform().a || 1);
  const dw = Math.max(1, Math.round(width * dpr));
  const dh = Math.max(1, Math.round(height * dpr));
  const canvas = img.walk || (img.walk = document.createElement('canvas'));
  if (canvas.width !== dw || canvas.height !== dh) {
    canvas.width = dw;
    canvas.height = dh;
  }
  const brush = canvas.getContext('2d');
  const frame = brush.createImageData(dw, dh);
  const src = img.pixels;
  for (let y = 0; y < dh; y++) {
    const v = dh === 1 ? 0 : y / (dh - 1);
    for (let x = 0; x < dw; x++) {
      const u = dw === 1 ? 0 : x / (dw - 1);
      const shift = partShift(kind, u, v, stride, height, travel);
      const color = sample(
        src.data, src.width, src.height,
        (x / dpr - shift.x) / width * src.width,
        (y / dpr - shift.y) / height * src.height,
      );
      if (!color) continue;
      const i = (y * dw + x) * 4;
      frame.data[i] = color[0];
      frame.data[i + 1] = color[1];
      frame.data[i + 2] = color[2];
      frame.data[i + 3] = color[3];
    }
  }
  brush.putImageData(frame, 0, 0);
  ctx.drawImage(canvas, -width / 2, -height, width, height);
}

function place(points, x, y, scaleX, scaleY, angle) {
  const sin = Math.sin(angle), cos = Math.cos(angle);
  const moved = new Array(points.length);
  for (let i = 0; i < points.length; i += 2) {
    const u = points[i] * scaleX, v = points[i + 1] * scaleY;
    moved[i] = x + u * cos - v * sin;
    moved[i + 1] = y + u * sin + v * cos;
  }
  return moved;
}

function polygon(ctx, points, r, color, alpha) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = hex(color);
  ctx.strokeStyle = hex(color);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (points.length === 2) {
    ctx.beginPath();
    ctx.arc(points[0], points[1], r, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  if (points.length > 4) {
    ctx.closePath();
    ctx.fill();
  }
  if (r > 0) {
    ctx.lineWidth = r * 2;
    ctx.stroke();
  }
}

function ellipse(ctx, x, y, rx, ry, angle, color, alpha, petal, ring) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = hex(color);
  ctx.strokeStyle = hex(color);
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.max(rx, 0.2), Math.max(ry, 0.2), 0, 0, Math.PI * 2);
  if (petal) {
    ctx.clip();
    ctx.beginPath();
    ctx.rect(-rx, -ry * 0.15, rx * 2, ry * 1.3);
  }
  if (ring) {
    ctx.lineWidth = 0.9;
    ctx.stroke();
  } else {
    ctx.fill();
  }
  ctx.restore();
}

function leaf(ctx, phase, x, y, length, angle, turn, alpha, light) {
  let outline = ginkgo, color = light ? 0xd99a1c : 0xf4c542;
  if (phase > Math.PI) {
    outline = maple;
    color = light ? 0xc9502b : 0xe8663c;
  }
  polygon(ctx, place(outline, x, y, length * turn, length, angle), 0, color, alpha);
}

function pileHeight(x, w, t, effect, level, sweeping, cleaner, direction) {
  const full = effect === 'snow' ? 30 : effect === 'rain' ? 10 : 24;
  let high = full * level * (0.68 + 0.2 * Math.sin(x * 0.013 + 1) + 0.12 * Math.sin(x * 0.041 + 2.3));
  if (effect === 'rain') high = full * level + level * Math.sin(x * 0.05 + t * 2);
  if (sweeping) {
    const ahead = (x - cleaner) * direction - 14;
    high *= Math.min(1, Math.max(0, ahead / 12)) * (1 + 0.3 * Math.exp(-(((ahead - 14) / 10) ** 2)));
  }
  return high;
}

function paintPile(ctx, w, h, t, settings, clock) {
  const figures = settings.figures ?? [];
  const cycle = Math.floor(clock.progress / 2);
  const phase = clock.progress - 2 * cycle;
  const direction = cycle % 2 === 0 ? 1 : -1;
  let level = phase;
  const sweeping = phase >= 1 && figures.length > 0;
  if (sweeping) level = clock.peak;
  else if (phase >= 1) level = clock.peak * (2 - phase);

  const cleaner = w / 2 + direction * (phase - 1.5) * (w + 80);
  let alpha = settings.opacity * 0.9;
  let base = 0xb5622c;
  let front = 0xffb6ce, back = 0xffe0ea;
  if (settings.effect === 'snow') base = 0xedf8ff;
  if (settings.effect === 'rain') {
    alpha = settings.opacity * 0.6;
    base = 0x7fb4de;
  }
  if (settings.effect === 'sakura') base = 0xf2a3bd;
  if (settings.light) {
    front = 0xe47196;
    back = 0xee97b3;
    base = { snow: 0x9db8d2, rain: 0x467394, sakura: 0xe99ab3, leaves: 0xbf6a2c }[settings.effect];
  }

  const height = x => pileHeight(x, w, t, settings.effect, level, sweeping, cleaner, direction);
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w + 3; x += 3) ctx.lineTo(x, h - height(x));
  ctx.lineTo(w + 3, h);
  ctx.closePath();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = hex(base);
  ctx.fill();

  if (settings.effect === 'sakura' || settings.effect === 'leaves') {
    const spacing = settings.effect === 'leaves' ? 8 : 5;
    for (const p of particles.slice(0, Math.min(particles.length, Math.floor(w / spacing)))) {
      const x = p.x * w;
      const high = height(x);
      if (high <= 2 || level <= p.y * 0.6) continue;
      const y = h - high * (0.25 + 0.8 * p.depth);
      if (settings.effect === 'leaves') {
        leaf(ctx, p.phase, x, y, 6 + 3 * p.depth, p.phase * 2, 0.8, alpha, settings.light);
        continue;
      }
      const turn = Math.cos(p.phase * 5), long = 4 + 2 * p.depth;
      ellipse(ctx, x, y, long * (0.1 + 0.56 * Math.abs(turn)), long, p.phase * 2, turn < 0 ? back : front, alpha, true, false);
    }
  }

  if (!sweeping) return;
  const figure = figures[cycle % figures.length];
  const stride = (phase - 1) * 20 * 2 * Math.PI * 1.05;
  const travel = Math.min(8, (w + 80) / 20 / (2 * 1.05));
  if (figure.sprite) {
    const img = figure.image;
    if (!img?.complete || !img.naturalWidth) return;
    const height = figure.height;
    const width = height * img.naturalWidth / img.naturalHeight;
    const pose = walkPose(stride, figure.bob);
    ctx.save();
    ctx.globalAlpha = settings.opacity * 0.28 * pose.shadow;
    ctx.fillStyle = settings.light ? '#6d86a0' : '#101826';
    ctx.beginPath();
    ctx.ellipse(cleaner, h - 2, width * 0.22 * pose.shadow, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = settings.opacity;
    ctx.translate(cleaner + pose.sway * direction, h - 1 - pose.lift);
    ctx.scale(direction * pose.scaleX, pose.scaleY);
    ctx.rotate(-pose.lean - Math.sin(stride) * figure.tilt);
    drawWalker(ctx, img, figure.sprite, width, height, stride, travel);
    ctx.restore();
    return;
  }
  const pose = walkPose(stride, figure.bob);
  for (const one of figure.shapes) {
    let points = one.p;
    if (one.s?.length === 4) {
      points = place(points, -one.s[0], -one.s[1], 1, 1, 0);
      points = place(points, one.s[0], one.s[1], 1, 1, one.s[2] * Math.sin(stride + one.s[3]));
    }
    points = place(points, 0, 0, 1, 1, Math.sin(stride) * figure.tilt - pose.lean);
    points = place(points, cleaner + pose.sway * direction, h - 1 - pose.lift, direction * pose.scaleX, pose.scaleY, 0);
    polygon(ctx, points, one.r, one.c, settings.opacity);
  }
}

export function paint(ctx, width, height, time, settings, clock) {
  ctx.clearRect(0, 0, width, height);
  if (settings.effect === 'off' || settings.opacity === 0) return;

  const w = width, h = height;
  let snow = 0xedf8ff, front = 0xffb6ce, back = 0xffe0ea, rain = 0xaed5f6;
  if (settings.light) {
    snow = 0x638aae;
    front = 0xe47196;
    back = 0xee97b3;
    rain = 0x467394;
  }
  let star = 0xe6eeff, glow = 0xffd977, seed = 0xf5f5ee;
  if (settings.light) {
    star = 0x58708f;
    glow = 0xc77f0a;
    seed = 0x6b7f99;
  }

  const count = particleCount(w, h, settings);
  for (const p of particles.slice(0, count)) {
    const d = p.depth;
    let alpha = settings.opacity * (0.32 + 0.68 * d);
    const wave = Math.sin(time * (0.6 + d) + p.phase);
    let x = ((p.x + 1) * (w + 32) + 4 * time + wave * 14) % (w + 32) - 16;
    let y = (p.y * (h + 32) + time * (18 + 67 * d)) % (h + 32) - 16;
    let rx = 0.55 + 1.9 * d * d;
    let ry = rx, angle = 0, color = snow, ring = false;

    if (settings.effect === 'leaves') {
      x = ((p.x + 2) * (w + 32) + 15 * time + wave * 38) % (w + 32) - 16;
      y = (p.y * (h + 32) + time * (14 + 52 * d)) % (h + 32) - 16;
      const turn = 0.25 + 0.75 * Math.abs(Math.cos(time * (1.3 + d) + p.phase));
      leaf(ctx, p.phase, x, y, 5 + 6 * d, p.phase + wave + time * (d - 0.45), turn, alpha, settings.light);
      continue;
    }
    if (settings.effect === 'fireflies') {
      x = p.x * w + Math.sin(time * (0.16 + 0.2 * d) + p.phase) * 60;
      y = p.y * h + Math.cos(time * (0.13 + 0.17 * d) + p.phase * 2) * 40;
      alpha *= (0.5 + 0.5 * Math.sin(time * (0.9 + 0.8 * d) + p.phase * 3)) ** 2;
      for (const [radius, fade] of [[10, 0.08], [6.5, 0.21], [3.8, 0.44], [1.7, 1]]) {
        polygon(ctx, [x, y], radius * (0.7 + 0.6 * d), glow, alpha * fade);
      }
      continue;
    }
    if (settings.effect === 'meteor') {
      alpha *= 0.35 + 0.65 * Math.sin(time * (0.4 + d) + p.phase) ** 2;
      polygon(ctx, [p.x * w, p.y * h * 0.55], 0.5 + 0.8 * d, star, alpha);
      continue;
    }
    if (settings.effect === 'dandelion') {
      x = ((p.x + 1) * (w + 32) + 16 * time + wave * 22) % (w + 32) - 16;
      y = h + 16 - ((p.y * (h + 32) + time * (10 + 26 * d)) % (h + 32));
      const long = 5 + 6 * d, lean = 0.25 + 0.25 * wave;
      for (let i = 0; i < 8; i++) {
        const turn = i === 7 ? lean + Math.PI / 2 : lean - Math.PI / 2 + (i - 3) * 0.38;
        const tipX = x + long * Math.cos(turn), tipY = y + long * Math.sin(turn);
        polygon(ctx, [x, y, tipX, tipY], 0.35, seed, alpha);
        if (i === 7) polygon(ctx, [tipX, tipY], 0.9, seed, alpha);
      }
      continue;
    }
    if (settings.effect === 'sakura') {
      x = ((p.x + 2) * (w + 32) + 21 * time + wave * 34) % (w + 32) - 16;
      const turn = Math.cos(time * (1.3 + d) + p.phase);
      angle = p.phase + wave + time * (d - 0.45);
      ry = 3 + 5 * d;
      rx = ry * (0.1 + 0.56 * Math.abs(turn));
      color = turn < 0 ? back : front;
    }
    if (settings.effect === 'rain') {
      color = rain;
      const floor = h * (0.86 + 0.14 * d), speed = 380 + 590 * d;
      let cycle = floor + 16;
      if (d > 0.55) cycle += speed * 0.36;
      y = (p.y * cycle + time * speed) % cycle - 16;
      x = (p.x * (w + 32) + 0.14 * Math.max(0, floor - y)) % (w + 32) - 16;
      if (y < floor) {
        rx = 0.35 + d * 0.35;
        ry = 4 + d * 11;
        angle = 0.139;
        x = x + 0.14 * ry;
        y = y - ry;
        alpha *= 0.72;
      } else {
        const age = (y - floor) / (speed * 0.36);
        rx = 1 + age * (5 + 9 * d);
        y = floor;
        ry = 0.22 * rx;
        ring = true;
        alpha *= 0.65 * (1 - age);
      }
    }
    if (RATES[settings.effect]) ellipse(ctx, x, y, rx, ry, angle, color, alpha, settings.effect === 'sakura', ring);
  }

  if (settings.effect === 'meteor') {
    const slot = Math.floor(time / 9);
    const age = (time - slot * 9 - 3 * fraction(slot * 12.7 + 1)) / 1.1;
    if (age > 0 && age < 1) {
      const reach = Math.min(420, w * 0.4);
      const x = w * (0.4 + 0.6 * fraction(slot * 7.3 + 2)) - reach * age;
      const y = h * (0.04 + 0.25 * fraction(slot * 3.9 + 3)) + reach * age * 0.42;
      for (let i = 0; i < 16; i++) {
        const from = i / 16 * reach * 0.3, to = (i + 1) / 16 * reach * 0.3;
        const alpha = settings.opacity * Math.sin(age * Math.PI) * (1 - i / 16) ** 2;
        polygon(ctx, [x + from, y - from * 0.42, x + to, y - to * 0.42], 0.9 - i * 0.04, star, alpha);
      }
    }
  }

  if (settings.pile && piles(settings.effect)) paintPile(ctx, w, h, time, settings, clock);
}
