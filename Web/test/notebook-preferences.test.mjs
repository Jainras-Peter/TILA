import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, beforeEach, test } from 'node:test';
import { createServer } from 'vite';

let server;
let cacheDir;
let preferences;
let format;
let stored;

before(async () => {
  cacheDir = await mkdtemp(join(tmpdir(), 'tila-preferences-test-'));
  server = await createServer({
    cacheDir,
    configFile: false,
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, ws: false },
  });
  preferences = await server.ssrLoadModule('/src/app/features/notebook/notebook-preferences.ts');
  format = await server.ssrLoadModule('/src/app/shared/utils/format.ts');
});

beforeEach(() => {
  stored = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (key) => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) },
  });
});

after(async () => {
  delete globalThis.localStorage;
  await server?.close();
  if (cacheDir) await rm(cacheDir, { recursive: true, force: true });
});

test('keeps the colour and tutors picked for one notebook', () => {
  const picked = { color: 'pink', tutorIds: ['explainer'] };
  preferences.savePreferences('one', picked);
  assert.deepEqual(preferences.loadPreferences('one'), picked);
  assert.deepEqual(preferences.loadPreferences('two').tutorIds, []);
});

test('falls back to a steady colour when the saved value is unusable', () => {
  const fallback = preferences.loadPreferences('one');
  for (const value of ['{broken', '"text"', '{"color":"red","tutorIds":"explainer"}']) {
    preferences.savePreferences('one', {});
    const [key] = stored.keys();
    stored.set(key, value);
    assert.deepEqual(preferences.loadPreferences('one'), fallback);
  }
});

test('formats minutes', () => {
  assert.deepEqual([0, 40, 60, 345].map(format.formatMinutes), ['0 min', '40 min', '1 h', '5 h 45 min']);
});
