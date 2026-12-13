import assert from "node:assert/strict";
import { test } from "node:test";

await import("fake-indexeddb/auto");

test("saved hymn collections follow stable hymn IDs when numbers change", async () => {
  const values = new Map();
  globalThis.localStorage = {
    getItem: (key) => values.get(key) || null,
    setItem: (key, value) => values.set(key, value),
  };
  globalThis.CustomEvent = class CustomEvent {
    constructor(type, options = {}) {
      this.type = type;
      this.detail = options.detail;
    }
  };
  globalThis.window = { dispatchEvent() {} };

  const { getPreferences, reconcileHymnReferences } = await import("../src/lib/preferences.js");
  const { offlineDb } = await import("../src/lib/offlineDb.js");

  assert.equal(getPreferences().settings.theme, "dark");
  values.set("nuer-hymnal-user-preferences", JSON.stringify({
    settings: { theme: "light" },
    favorites: [12],
    bookmarks: [14],
    playlists: [{ id: "playlist-1", name: "Service", hymnNumbers: [12] }],
  }));
  assert.equal(getPreferences().settings.theme, "light");

  reconcileHymnReferences([
    { _id: "hymn-12", songNumber: 12 },
    { _id: "hymn-14", songNumber: 14 },
  ]);
  reconcileHymnReferences([
    { _id: "hymn-12", songNumber: 9 },
    { _id: "hymn-14", songNumber: 13 },
    { _id: "new-hymn-12", songNumber: 12 },
  ]);

  const preferences = JSON.parse(values.get("nuer-hymnal-user-preferences"));
  assert.deepEqual(preferences.favorites, [9]);
  assert.deepEqual(preferences.bookmarks, [13]);
  assert.deepEqual(preferences.playlists[0].hymnNumbers, [9]);
  assert.deepEqual(preferences.favoriteIds, ["hymn-12"]);

  await new Promise((resolve) => setTimeout(resolve, 20));
  offlineDb.close();
  await offlineDb.delete();
});
