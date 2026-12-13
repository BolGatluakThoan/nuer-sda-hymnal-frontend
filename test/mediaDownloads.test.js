import assert from "node:assert/strict";
import { test } from "node:test";

await import("fake-indexeddb/auto");

test("audio downloads stream into Cache Storage and can be removed", async (context) => {
  const cached = new Map();
  const cache = {
    async match(url) {
      const response = cached.get(String(url));
      return response?.clone();
    },
    async put(url, response) {
      const body = await response.arrayBuffer();
      cached.set(String(url), new Response(body, { headers: response.headers }));
    },
    async delete(url) {
      return cached.delete(String(url));
    },
  };
  globalThis.caches = { open: async () => cache };
  globalThis.window = { caches: globalThis.caches };
  globalThis.fetch = async () => new Response(new Uint8Array([1, 2, 3, 4]), {
    headers: { "Content-Type": "audio/mpeg", "Content-Length": "4" },
  });

  const { downloadAudio, getAudioDownload, removeAudioDownload } =
    await import("../src/lib/mediaDownloads.js");
  const { offlineDb } = await import("../src/lib/offlineDb.js");
  context.after(async () => {
    offlineDb.close();
    await offlineDb.delete();
  });

  const progress = [];
  const hymn = { _id: "hymn-1", songNumber: 8, audio: { url: "https://example.test/hymn.mp3" } };
  const metadata = await downloadAudio(hymn, (value) => progress.push(value));

  assert.equal(metadata.size, 4);
  assert.equal((await getAudioDownload(hymn.audio.url)).hymnId, "hymn-1");
  assert.ok(progress.some((value) => value.loaded === 4));

  await removeAudioDownload(hymn.audio.url);
  assert.equal(await getAudioDownload(hymn.audio.url), null);
});
