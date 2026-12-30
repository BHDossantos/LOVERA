import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// Minimal browser globals the transport touches.
const store = new Map();
globalThis.window = {
  localStorage: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  },
};
let online = true;
Object.defineProperty(globalThis, 'navigator', { configurable: true, get: () => ({ onLine: online }) });

const { api, refreshSession, hasStoredSession, ApiError, sessionRejected } = await import('../src/lib/api.ts');

const reply = (status, body, isJson = true) => async () => ({
  ok: status >= 200 && status < 300,
  status,
  text: async () => (isJson ? JSON.stringify(body) : body),
  json: async () => (isJson ? body : JSON.parse(body)),
});

beforeEach(() => {
  store.clear();
  online = true;
});

test('an API that is down does not sign a returning member out', async () => {
  for (const status of [500, 502, 503, 504, 429]) {
    store.set('mm.refresh', 'r1');
    globalThis.fetch = reply(status, '<html>Service Unavailable</html>', false);
    assert.equal(await refreshSession(), false);
    assert.equal(hasStoredSession(), true, `session kept on ${status}`);
  }
});

test('a refused refresh token still ends the session', async () => {
  for (const status of [400, 401, 403, 422]) {
    store.set('mm.refresh', 'r1');
    globalThis.fetch = reply(status, { error: { code: 'AUTH_REQUIRED', message: 'Session expired. Sign in again.' } });
    assert.equal(await refreshSession(), false);
    assert.equal(hasStoredSession(), false, `session cleared on ${status}`);
    assert.equal(sessionRejected(status), true);
  }
});

test('a non-JSON 5xx from the proxy reads as "can\'t reach Lovera", not "Unexpected response"', async () => {
  globalThis.fetch = reply(502, 'Bad Gateway', false);
  await assert.rejects(api('/auth/start', { method: 'POST', body: { email: 'a@example.com' } }), (err) => {
    assert.ok(err instanceof ApiError);
    assert.equal(err.code, 'DEPENDENCY_UNAVAILABLE');
    assert.equal(err.body.retryable, true);
    assert.match(err.message, /can't reach Lovera/);
    return true;
  });
});

test('no response while the browser is online is our outage; offline stays offline', async () => {
  globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
  await assert.rejects(api('/me'), (err) => err.code === 'DEPENDENCY_UNAVAILABLE');
  online = false;
  await assert.rejects(api('/me'), (err) => err.code === 'OFFLINE');
});

test('JSON errors from the API are passed through unchanged', async () => {
  globalThis.fetch = reply(503, { error: { code: 'DEPENDENCY_UNAVAILABLE', message: 'We could not send the code just now. Try again in a moment.', retryable: true } });
  await assert.rejects(api('/auth/start', { method: 'POST', body: {} }), (err) => err.message === 'We could not send the code just now. Try again in a moment.');
  globalThis.fetch = reply(404, 'Not Found', false);
  await assert.rejects(api('/nope'), (err) => err.code === 'INTERNAL');
});
