import assert from "node:assert/strict";
import { test } from "node:test";

await import("fake-indexeddb/auto");

test("bundled hymns seed and upgrade atomically without replacing user data or newer syncs", async (context) => {
  Object.defineProperty(globalThis, "navigator", { value: { onLine: true }, configurable: true });
  globalThis.localStorage = { getItem: () => null, setItem() {} };
  globalThis.window = { dispatchEvent() {} };

  const { getCachedHymns, getOfflineRecord, offlineDb } = await import("../src/lib/offlineDb.js");
  const {
    getPreloadedHymns,
    installBundledHymnDatabase,
    readBundledHymnBundle,
  } = await import("../src/lib/bundledHymns.js");
  context.after(async () => {
    delete globalThis.window.__NUER_SDA_HYMN_BUNDLE__;
    delete globalThis.window.__NUER_SDA_HYMN_PREVIEW__;
    offlineDb.close();
    await offlineDb.delete();
  });

  const firstManifest = {
    formatVersion: 1,
    cursor: "111111111111111111111111",
    exportedAt: "2026-12-10T12:00:00.000Z",
    hymnCount: 2,
    file: "hymns-v1.json",
  };
  const firstBundle = {
    ...firstManifest,
    hymns: [
      { _id: "aaaaaaaaaaaaaaaaaaaaaaaa", songNumber: 1, title: "First", category: "Praise" },
      { _id: "bbbbbbbbbbbbbbbbbbbbbbbb", songNumber: 2, title: "Second", sections: [{ content: { plainText: "Lyrics" } }] },
    ],
  };

  const bundleRequests = [];
  globalThis.window.__NUER_SDA_HYMN_PREVIEW__ = [firstBundle.hymns[0]];
  assert.equal(
    getPreloadedHymns(),
    globalThis.window.__NUER_SDA_HYMN_PREVIEW__,
    "older preview bootstraps remain available while migrating",
  );
  globalThis.window.__NUER_SDA_HYMN_BUNDLE__ = { manifest: firstManifest, bundle: firstBundle };
  assert.deepEqual(getPreloadedHymns(), firstBundle.hymns, "the full APK catalog is available synchronously");
  globalThis.fetch = async (url) => {
    bundleRequests.push(String(url));
    return {
    status: 200,
    ok: true,
    json: async () => String(url).endsWith("hymns-manifest-v1.json") ? firstManifest : firstBundle,
    };
  };
  const { bundle: readyBundle } = await readBundledHymnBundle();
  assert.deepEqual(readyBundle.hymns, firstBundle.hymns);
  assert.deepEqual(bundleRequests, [], "the embedded catalog avoids a startup fetch");
  assert.equal((await getCachedHymns()).length, 0, "the bundled hymns can render before IndexedDB seeding");
  globalThis.fetch = async () => { throw new Error("Preloaded hymns should not fetch."); };
  assert.deepEqual((await readBundledHymnBundle()).bundle.hymns, firstBundle.hymns);

  assert.equal(await installBundledHymnDatabase(firstManifest, firstBundle), true);
  assert.equal((await getCachedHymns()).length, 2);
  assert.equal((await getOfflineRecord("syncState", "hymns")).cursor, firstManifest.cursor);

  const syncRequests = [];
  globalThis.fetch = async (url) => {
    syncRequests.push(String(url));
    return { status: 200, ok: true, json: async () => ({ cursor: firstManifest.cursor }) };
  };
  const { syncHymns } = await import("../src/lib/hymnSync.js");
  await syncHymns({ force: true });
  assert.deepEqual(syncRequests, ["/api/sync/status"], "the bundled cursor skips a redundant full snapshot");

  await offlineDb.preferences.put({ key: "theme", value: "dark" });
  await offlineDb.bookmarks.put({ hymnId: "bbbbbbbbbbbbbbbbbbbbbbbb", createdAt: "2026-12-10T12:00:00.000Z" });

  const secondManifest = {
    ...firstManifest,
    cursor: "222222222222222222222222",
    exportedAt: "2026-12-11T12:00:00.000Z",
    hymnCount: 1,
  };
  const secondBundle = {
    ...secondManifest,
    hymns: [{ _id: "aaaaaaaaaaaaaaaaaaaaaaaa", songNumber: 3, title: "First updated" }],
  };
  assert.equal(await installBundledHymnDatabase(secondManifest, secondBundle), true);
  assert.deepEqual((await getCachedHymns()).map(({ _id, songNumber, title }) => ({ _id, songNumber, title })), [
    { _id: "aaaaaaaaaaaaaaaaaaaaaaaa", songNumber: 3, title: "First updated" },
  ]);
  assert.deepEqual(await offlineDb.preferences.get("theme"), { key: "theme", value: "dark" });
  assert.equal((await offlineDb.bookmarks.get("bbbbbbbbbbbbbbbbbbbbbbbb")).hymnId, "bbbbbbbbbbbbbbbbbbbbbbbb");

  await offlineDb.hymns.put({ _id: "cccccccccccccccccccccccc", songNumber: 4, title: "Newer online hymn" });
  await offlineDb.syncState.put({
    key: "hymns",
    snapshotComplete: true,
    cursor: "333333333333333333333333",
    lastSyncedAt: "2026-12-12T12:00:00.000Z",
  });
  assert.equal(await installBundledHymnDatabase(secondManifest, secondBundle), false);
  assert.equal(await offlineDb.hymns.get("cccccccccccccccccccccccc").then((hymn) => hymn.title), "Newer online hymn");

  globalThis.fetch = async () => { throw new TypeError("Failed to fetch"); };
  await assert.rejects(syncHymns({ force: true }), /Failed to fetch/);
  assert.equal(await offlineDb.hymns.get("cccccccccccccccccccccccc").then((hymn) => hymn.title), "Newer online hymn");
});
