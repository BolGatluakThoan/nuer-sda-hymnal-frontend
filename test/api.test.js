import assert from "node:assert/strict";
import { test } from "node:test";
import { api, forgetAdminSessionToken, isApiUnavailable, isNetworkError, rememberAdminSessionToken } from "../src/lib/api.js";

test("admin API network failures are distinguished from server responses", () => {
  assert.equal(isNetworkError(new TypeError("Failed to fetch")), true);
  assert.equal(isNetworkError(Object.assign(new Error("Request timed out"), { name: "TimeoutError" })), true);
  assert.equal(isNetworkError(Object.assign(new Error("Request failed (503)."), { status: 503 })), false);
  assert.equal(isApiUnavailable(Object.assign(new Error("Service unavailable"), { status: 503 })), true);
  assert.equal(isApiUnavailable(Object.assign(new Error("Invalid credentials"), { status: 401 })), false);
});

test("admin API requests use the in-memory token when local storage is unavailable", async () => {
  const originalFetch = globalThis.fetch;
  const originalLocalStorage = globalThis.localStorage;
  let requestOptions;
  globalThis.localStorage = {
    getItem() { throw new Error("storage unavailable"); },
    setItem() { throw new Error("storage unavailable"); },
    removeItem() { throw new Error("storage unavailable"); },
  };
  globalThis.fetch = async (_url, options) => {
    requestOptions = options;
    return { ok: true, status: 200, json: async () => ({}) };
  };

  try {
    rememberAdminSessionToken("android-session-token");
    await api("/admin/config");
    assert.equal(requestOptions.headers.Authorization, "Bearer android-session-token");
    assert.equal(requestOptions.cache, "no-store");
  } finally {
    forgetAdminSessionToken();
    globalThis.fetch = originalFetch;
    if (originalLocalStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = originalLocalStorage;
  }
});
