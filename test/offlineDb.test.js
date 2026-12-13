import assert from "node:assert/strict";
import { test } from "node:test";

await import("fake-indexeddb/auto");

function openLegacyCache() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("nuer-hymnal-cache", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("cache");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

test("Dexie upgrade preserves existing public cache and indexes cached hymns", async () => {
  const hymn = { _id: "hymn-1", songNumber: 14, title: "Test hymn", category: "Praise" };
  const legacyDb = await openLegacyCache();
  await new Promise((resolve, reject) => {
    const transaction = legacyDb.transaction("cache", "readwrite");
    transaction.objectStore("cache").put([hymn], "/hymns");
    transaction.objectStore("cache").put({ value: "kept" }, "/config");
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
  });
  legacyDb.close();

  const { cacheRead, getCachedHymnById, getCachedHymnByNumber, getCachedHymns, offlineDb } =
    await import("../src/lib/offlineDb.js");

  assert.deepEqual(await cacheRead("/config"), { value: "kept" });
  assert.deepEqual(await getCachedHymns(), [hymn]);
  assert.deepEqual(await getCachedHymnById("hymn-1"), hymn);
  assert.deepEqual(await getCachedHymnByNumber(14), hymn);

  offlineDb.close();
  await offlineDb.delete();
});
