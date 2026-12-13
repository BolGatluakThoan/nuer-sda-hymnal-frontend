import assert from "node:assert/strict";
import { test } from "node:test";

await import("fake-indexeddb/auto");

test("initial snapshot and renumbered changes persist without fetching a full hymn list", async (context) => {
  Object.defineProperty(globalThis, "navigator", { value: { onLine: true }, configurable: true });
  globalThis.localStorage = {
    getItem: () => null,
    setItem() {},
  };
  globalThis.window = { dispatchEvent() {} };
  let statusRequests = 0;
  globalThis.fetch = async (url) => {
    const requestUrl = String(url);
    let payload;
    if (requestUrl.includes("/sync/snapshot")) {
      payload = {
        hymns: [
          { _id: "aaaaaaaaaaaaaaaaaaaaaaaa", songNumber: 1, title: "First hymn" },
          { _id: "bbbbbbbbbbbbbbbbbbbbbbbb", songNumber: 2, title: "Second hymn" },
        ],
        nextCursor: "bbbbbbbbbbbbbbbbbbbbbbbb",
        hasMore: false,
      };
    } else if (requestUrl.includes("/sync/changes")) {
      payload = {
        changes: [
          { type: "upsert", hymn: { _id: "aaaaaaaaaaaaaaaaaaaaaaaa", songNumber: 2, title: "First hymn" } },
          { type: "upsert", hymn: { _id: "bbbbbbbbbbbbbbbbbbbbbbbb", songNumber: 1, title: "Second hymn" } },
        ],
        nextCursor: "cccccccccccccccccccccccc",
        hasMore: false,
      };
    } else if (requestUrl.includes("/sync/status")) {
      statusRequests += 1;
      payload = { cursor: statusRequests === 1 ? "111111111111111111111111" : "cccccccccccccccccccccccc" };
    } else {
      throw new Error(`Unexpected request: ${requestUrl}`);
    }
    return { status: 200, ok: true, json: async () => payload };
  };

  const { getCachedHymns, getOfflineRecord, offlineDb } = await import("../src/lib/offlineDb.js");
  const { syncHymns } = await import("../src/lib/hymnSync.js");
  context.after(async () => {
    offlineDb.close();
    await offlineDb.delete();
  });

  await syncHymns({ force: true });
  const cached = await getCachedHymns();
  const syncState = await getOfflineRecord("syncState", "hymns");

  assert.deepEqual(cached.map(({ _id, songNumber }) => ({ _id, songNumber })), [
    { _id: "bbbbbbbbbbbbbbbbbbbbbbbb", songNumber: 1 },
    { _id: "aaaaaaaaaaaaaaaaaaaaaaaa", songNumber: 2 },
  ]);
  assert.equal(syncState.cursor, "cccccccccccccccccccccccc");

  let failedRequestCount = 0;
  globalThis.fetch = async () => {
    failedRequestCount += 1;
    throw new TypeError("Failed to fetch");
  };
  await assert.rejects(syncHymns({ force: true }), /Failed to fetch/);
  const { getHymnSyncStatus } = await import("../src/lib/hymnSync.js");
  assert.equal(getHymnSyncStatus().error, "network");
  assert.equal((await syncHymns()).phase, "error");
  assert.equal(failedRequestCount, 1, "an automatic retry is throttled after failure");
  await assert.rejects(syncHymns({ force: true }), /Failed to fetch/);
  assert.equal(failedRequestCount, 2, "a manual retry bypasses the cooldown");
  let releaseStatusRequest;
  let markStatusRequestStarted;
  const statusRequestStarted = new Promise((resolve) => { markStatusRequestStarted = resolve; });
  globalThis.fetch = () => new Promise((resolve) => {
    releaseStatusRequest = () => resolve({
      status: 200,
      ok: true,
      json: async () => ({ cursor: "cccccccccccccccccccccccc" }),
    });
    markStatusRequestStarted();
  });
  const reconnectSync = syncHymns({ force: true });
  await statusRequestStarted;
  assert.equal(getHymnSyncStatus().error, "network", "keep the offline state until a reconnect succeeds");
  releaseStatusRequest();
  await reconnectSync;
  assert.equal(getHymnSyncStatus().error, "");
  globalThis.navigator.onLine = false;
  (await import("../src/lib/hymnSync.js")).markHymnSyncOffline();
  assert.equal(getHymnSyncStatus().phase, "offline");
  assert.equal(getHymnSyncStatus().error, "network");
  assert.equal(failedRequestCount, 2, "going offline does not start another request");
});

test("incremental renumber conflicts recover through a fresh snapshot", async (context) => {
  Object.defineProperty(globalThis, "navigator", { value: { onLine: true }, configurable: true });
  globalThis.localStorage = { getItem: () => null, setItem() {} };
  globalThis.window = { dispatchEvent() {} };
  let statusRequests = 0;
  let snapshotRequests = 0;
  globalThis.fetch = async (url) => {
    const requestUrl = String(url);
    let payload;
    if (requestUrl.includes("/sync/status")) {
      statusRequests += 1;
      payload = { cursor: statusRequests === 1 ? "111111111111111111111111" : "222222222222222222222222" };
    } else if (requestUrl.includes("/sync/snapshot")) {
      snapshotRequests += 1;
      payload = {
        hymns: snapshotRequests === 1
          ? [
            { _id: "aaaaaaaaaaaaaaaaaaaaaaaa", songNumber: 1, title: "First hymn" },
            { _id: "bbbbbbbbbbbbbbbbbbbbbbbb", songNumber: 2, title: "Second hymn" },
          ]
          : [
            { _id: "aaaaaaaaaaaaaaaaaaaaaaaa", songNumber: 2, title: "First hymn" },
            { _id: "bbbbbbbbbbbbbbbbbbbbbbbb", songNumber: 1, title: "Second hymn" },
          ],
        nextCursor: "bbbbbbbbbbbbbbbbbbbbbbbb",
        hasMore: false,
      };
    } else if (requestUrl.includes("/sync/changes")) {
      payload = {
        changes: [{ type: "upsert", hymn: { _id: "aaaaaaaaaaaaaaaaaaaaaaaa", songNumber: 2, title: "First hymn" } }],
        nextCursor: "222222222222222222222222",
        hasMore: false,
      };
    } else {
      throw new Error(`Unexpected request: ${requestUrl}`);
    }
    return { status: 200, ok: true, json: async () => payload };
  };

  const { getCachedHymns, offlineDb } = await import("../src/lib/offlineDb.js");
  const { syncHymns } = await import("../src/lib/hymnSync.js");
  await offlineDb.open();
  context.after(async () => {
    offlineDb.close();
    await offlineDb.delete();
  });

  await syncHymns({ force: true });

  assert.deepEqual((await getCachedHymns()).map(({ _id, songNumber }) => ({ _id, songNumber })), [
    { _id: "bbbbbbbbbbbbbbbbbbbbbbbb", songNumber: 1 },
    { _id: "aaaaaaaaaaaaaaaaaaaaaaaa", songNumber: 2 },
  ]);
  assert.equal(snapshotRequests, 2, "a number conflict triggers a full snapshot");
});
