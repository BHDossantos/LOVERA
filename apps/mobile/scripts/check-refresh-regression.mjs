// Run from the repository checkout with Node 24: node apps/mobile/scripts/check-refresh-regression.mjs
// Transport-only synthetic tests. No network, keychain, live customer data, or Expo device.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { test } from "node:test";

const source = await readFile(new URL("../src/api/client.ts", import.meta.url), "utf8");
let serial = 0;
async function fixture() {
  const storage = new Map();
  globalThis.__refreshTestStore = {
    getItemAsync: async (key) => storage.get(key) ?? null,
    setItemAsync: async (key, value) => storage.set(key, value),
    deleteItemAsync: async (key) => storage.delete(key),
  };
  globalThis.__refreshTestConstants = { expoConfig: { extra: { apiOrigin: "https://example.invalid" } } };
  const code = source
    .replace('import Constants from "expo-constants";', 'const Constants = globalThis.__refreshTestConstants;')
    .replace('import * as SecureStore from "expo-secure-store";', 'const SecureStore = globalThis.__refreshTestStore;');
  const compiled = stripTypeScriptTypes(code, { mode: "transform" }) + "\n//fixture " + serial++;
  const client = await import("data:text/javascript;base64," + Buffer.from(compiled).toString("base64"));
  return { client, storage };
}
const reply = (status, body) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
  text: async () => JSON.stringify(body),
});

test("a no-session refresh does not block later sign-in refresh", async () => {
  const { client } = await fixture();
  assert.equal(await client.refreshSession(), false);
  await client.setTokens("access1", "refresh1");
  let requests = 0;
  globalThis.fetch = async () => {
    requests++;
    return reply(200, { access_token: "access2", refresh_token: "refresh2" });
  };
  assert.equal(await client.refreshSession(), true);
  assert.equal(requests, 1);
  assert.equal(client.getAccessToken(), "access2");
});
test("transient server status preserves stored session and permits retry", async () => {
  const { client } = await fixture();
  await client.setTokens("access1", "refresh1");
  for (const status of [503, 429]) {
    globalThis.fetch = async () => reply(status, {});
    assert.equal(await client.refreshSession(), false);
    assert.equal(await client.hasStoredSession(), true);
  }
  globalThis.fetch = async () => reply(200, { access_token: "access2", refresh_token: "refresh2" });
  assert.equal(await client.refreshSession(), true);
});
test("explicit rejected refresh clears stored session", async () => {
  const { client } = await fixture();
  await client.setTokens("access1", "refresh1");
  globalThis.fetch = async () => reply(401, {});
  assert.equal(await client.refreshSession(), false);
  assert.equal(await client.hasStoredSession(), false);
});
test("invalid success response does not mutate valid stored tokens", async () => {
  const { client } = await fixture();
  await client.setTokens("access1", "refresh1");
  globalThis.fetch = async () => reply(200, {});
  assert.equal(await client.refreshSession(), false);
  assert.equal(await client.hasStoredSession(), true);
});
test("refresh result respects an explicit session clear", async () => {
  const { client } = await fixture();
  await client.setTokens("access1", "refresh1");
  let resolve, began;
  const started = new Promise((r) => { began = r; });
  globalThis.fetch = () => new Promise((r) => { resolve = r; began(); });
  const refresh = client.refreshSession();
  await started;
  await client.clearSession();
  resolve(reply(200, { access_token: "access2", refresh_token: "refresh2" }));
  assert.equal(await refresh, false);
  assert.equal(client.getAccessToken(), null);
  assert.equal(await client.hasStoredSession(), false);
});
test("previous refresh result respects replacement session", async () => {
  const { client, storage } = await fixture();
  await client.setTokens("access1", "refresh1");
  let resolve, began;
  const started = new Promise((r) => { began = r; });
  globalThis.fetch = () => new Promise((r) => { resolve = r; began(); });
  const refresh = client.refreshSession();
  await started;
  await client.setTokens("access-new", "refresh-new");
  resolve(reply(401, {}));
  assert.equal(await refresh, false);
  assert.equal(client.getAccessToken(), "access-new");
  assert.equal(storage.get("mm.refresh"), "refresh-new");
});
test("simultaneous refresh requests use one fetch", async () => {
  const { client } = await fixture();
  await client.setTokens("access1", "refresh1");
  let requests = 0;
  globalThis.fetch = async () => {
    requests++;
    return reply(200, { access_token: "access2", refresh_token: "refresh2" });
  };
  assert.deepEqual(await Promise.all([client.refreshSession(), client.refreshSession()]), [true, true]);
  assert.equal(requests, 1);
});
test("network failure keeps stored token", async () => {
  const { client } = await fixture();
  await client.setTokens("access1", "refresh1");
  globalThis.fetch = async () => { throw new Error("synthetic disconnected network"); };
  assert.equal(await client.refreshSession(), false);
  assert.equal(await client.hasStoredSession(), true);
});
