import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { apply, name } from '../src/index.js';
import { STORAGE_KEY, readSettings, writeSettings } from '../src/store.js';
import { defaults } from '../src/settings.js';

test('host plugin is an empty shell', () => {
  assert.equal(name, 'dsh-glassfall');
  assert.equal(typeof apply, 'function');
});

test('package declares a DSH 0.3 client bundle', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml');
  assert.equal(pkg.dsh.client.platform, 'web');
  assert.equal(pkg.exports['./client'], './lib/client.js');
  assert.equal(pkg.engines.dsh, '^0.3.0-rc.5');
});

test('invalid stored settings fall back to defaults', () => {
  const memory = new Map();
  globalThis.localStorage = {
    getItem: key => memory.get(key) ?? null,
    setItem: (key, value) => memory.set(key, value),
  };
  memory.set(STORAGE_KEY, '{"effect":"hail"}');
  assert.deepEqual(readSettings(), defaults);
  assert.equal(writeSettings({ ...defaults, density: 0 }), null);
  assert.equal(writeSettings({ ...defaults, effect: 'snow' }).effect, 'snow');
});
