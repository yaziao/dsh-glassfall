import { defaults, normalize } from './settings.js';

export const STORAGE_KEY = 'dsh-glassfall.settings';

const listeners = new Set();

export function readSettings() {
  try {
    return normalize(JSON.parse(globalThis.localStorage?.getItem(STORAGE_KEY) ?? 'null')) ?? { ...defaults };
  } catch {
    return { ...defaults };
  }
}

export function writeSettings(input) {
  const next = normalize(input);
  if (!next) return null;
  globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(next));
  for (const listener of listeners) listener(next);
  return next;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
