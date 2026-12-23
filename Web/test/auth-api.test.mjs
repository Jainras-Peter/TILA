import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { createServer } from 'vite';

const profile = { id: 'test-user', username: 'student', name: 'Test Student', email: 'student@example.test' };
const apiUser = { ...profile, is_active: true, is_superuser: false, is_verified: false };
const user = { ...profile, isActive: true, isSuperuser: false, isVerified: false };
let server;
let cacheDir;
let auth;

before(async () => {
  cacheDir = await mkdtemp(join(tmpdir(), 'tila-auth-test-'));
  server = await createServer({
    cacheDir,
    configFile: false,
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, ws: false },
  });
  auth = await server.ssrLoadModule('/src/app/core/auth/auth-api.ts');
  globalThis.document = { cookie: 'theme=light; csrftoken=test%2Btoken' };
});

after(async () => {
  delete globalThis.document;
  await server?.close();
  if (cacheDir) await rm(cacheDir, { recursive: true, force: true });
});

test('restores a session after seeding CSRF', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.credentials, 'include');
    assert.equal(options.headers.has('x-csrftoken'), false);
    return new Response(url.endsWith('/users/me') ? JSON.stringify(apiUser) : '{}');
  });

  assert.deepEqual(await auth.restoreSession(), user);
  assert.deepEqual(fetch.mock.calls.map(({ arguments: [url] }) => url), [
    '/api/v1/auth/csrf',
    '/api/v1/users/me',
  ]);
});

test('registers, signs in with form data, and loads the signed-in user', async (t) => {
  const password = 'a + & password';
  const details = { username: user.username, name: user.name, email: user.email, password };
  const fetch = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.credentials, 'include');
    if (url.endsWith('/users/me')) return new Response(JSON.stringify(apiUser));

    assert.equal(options.method, 'POST');
    assert.equal(options.headers.get('x-csrftoken'), 'test+token');
    if (url.endsWith('/register')) {
      assert.equal(options.headers.get('content-type'), 'application/json');
      assert.deepEqual(JSON.parse(options.body), details);
      return new Response('{}', { status: 201 });
    }
    assert.ok(options.body instanceof URLSearchParams);
    assert.deepEqual(Object.fromEntries(options.body), { username: user.username, password });
    return new Response(null, { status: 204 });
  });

  assert.deepEqual(await auth.register(details), user);
  assert.deepEqual(fetch.mock.calls.map(({ arguments: [url] }) => url), [
    '/api/v1/auth/register',
    '/api/v1/auth/cookie/login',
    '/api/v1/users/me',
  ]);
});

test('accepts an expired session at logout and surfaces other errors', async (t) => {
  let status = 401;
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, '/api/v1/auth/cookie/logout');
    assert.equal(options.method, 'POST');
    assert.equal(options.headers.get('x-csrftoken'), 'test+token');
    return new Response(null, { status });
  });

  await auth.logout();
  status = 503;
  await assert.rejects(auth.logout(), { status: 503 });
});
