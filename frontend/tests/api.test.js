import test from 'node:test';
import assert from 'node:assert/strict';
import { api } from '../src/services/api.js';

test('reports backend connection failures without hiding API validation errors', async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });

  globalThis.fetch = async () => { throw new TypeError('fetch failed'); };
  await assert.rejects(api('/auth/register'), /backend is running/);

  globalThis.fetch = async () => new Response('Proxy error', { status: 500 });
  await assert.rejects(api('/auth/register'), /backend is running/);

  globalThis.fetch = async () => Response.json({ message: 'Email is already registered.' }, { status: 409 });
  await assert.rejects(api('/auth/register'), /Email is already registered/);
});
