export function createClock() {
  return { progress: 0, peak: 1 };
}

export function reset(clock) {
  clock.progress = 0;
  clock.peak = 1;
}

export function advance(clock, dt, settings) {
  let seconds = dt;
  while (seconds > 0) {
    const next = Math.floor(clock.progress) + 1;
    const sweeping = next % 2 === 0;
    const rate = sweeping ? 1 / 20 : settings.speed * settings.density / (settings.cleanEvery * 60);
    const needed = (next - clock.progress) / rate;
    if (seconds < needed) {
      clock.progress += seconds * rate;
      return;
    }
    clock.progress = next;
    seconds -= needed;
    if (sweeping) clock.peak = 1;
  }
}
