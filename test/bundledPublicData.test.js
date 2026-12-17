import assert from "node:assert/strict";
import test from "node:test";
import { readBundledPublicData } from "../src/lib/bundledPublicData.js";

test("Android public data loads the matching packaged JSON asset", async () => {
  const requests = [];
  const config = { homepage: { showCategories: false } };
  const value = await readBundledPublicData("/config", "config", {
    platform: "android",
    baseUrl: "/app/",
    fetchAsset: async (url) => {
      requests.push(url);
      return { ok: true, json: async () => ({ config }) };
    },
  });

  assert.deepEqual(requests, ["/app/offline/config.json"]);
  assert.equal(value, config);
});

test("public data does not fetch packaged Android assets on web", async () => {
  let fetched = false;
  const value = await readBundledPublicData("/banners", "banners", {
    platform: "web",
    fetchAsset: async () => { fetched = true; },
  });

  assert.equal(value, null);
  assert.equal(fetched, false);
});

test("missing packaged public data falls back to the network request", async () => {
  const value = await readBundledPublicData("/announcements", "announcements", {
    platform: "android",
    fetchAsset: async () => ({ ok: false }),
  });

  assert.equal(value, null);
});