import { getOfflineRecord, putOfflineRecord, removeOfflineRecord } from "./offlineDb.js";

const MEDIA_CACHE = "nuer-hymnal-media";

export async function getAudioDownload(url) {
  if (!url || !("caches" in window)) return null;
  const cache = await caches.open(MEDIA_CACHE);
  const cachedResponse = await cache.match(url);
  const metadata = await getOfflineRecord("media", url);
  if (!cachedResponse) {
    if (metadata) await removeOfflineRecord("media", url);
    return null;
  }
  return metadata || { url, type: "audio", downloadedAt: null };
}

export async function downloadAudio(hymn, onProgress = () => {}) {
  const url = hymn.audio?.url;
  if (!url) throw new Error("This hymn does not have an audio file.");
  if (!/^https?:\/\//i.test(url)) throw new Error("Only HTTP or HTTPS audio URLs can be downloaded.");
  if (!("caches" in window)) throw new Error("Offline media storage is not available in this browser.");

  const response = await fetch(url, { mode: "cors" });
  if (!response.ok || response.type === "opaque") {
    throw new Error("The audio host does not allow this browser to download the file.");
  }
  const contentLength = Number(response.headers.get("content-length")) || null;
  const contentType = response.headers.get("content-type") || "audio/mpeg";
  let loaded = 0;
  const cache = await caches.open(MEDIA_CACHE);

  if (response.body?.tee) {
    const [cacheStream, progressStream] = response.body.tee();
    const cacheWrite = cache.put(url, new Response(cacheStream, {
      status: 200,
      headers: { "Content-Type": contentType },
    }));
    const reader = progressStream.getReader();
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        loaded += value.byteLength;
        onProgress({ loaded, total: contentLength });
      }
      await cacheWrite;
    } catch (error) {
      await cacheWrite.catch(() => {});
      throw error;
    }
  } else {
    const data = await response.arrayBuffer();
    loaded = data.byteLength;
    onProgress({ loaded, total: contentLength });
    await cache.put(url, new Response(data, {
      status: 200,
      headers: { "Content-Type": contentType },
    }));
  }

  const metadata = {
    url,
    hymnId: String(hymn._id),
    songNumber: hymn.songNumber,
    type: "audio",
    size: loaded,
    downloadedAt: new Date().toISOString(),
  };
  await putOfflineRecord("media", metadata);
  return metadata;
}

export async function removeAudioDownload(url) {
  if (!("caches" in window)) throw new Error("Offline media storage is not available in this browser.");
  const cache = await caches.open(MEDIA_CACHE);
  await cache.delete(url);
  await removeOfflineRecord("media", url);
}
