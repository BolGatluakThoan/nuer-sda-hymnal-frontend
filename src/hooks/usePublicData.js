import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../lib/api";
import { cacheRead, cacheWrite, getCachedHymns } from "../lib/offlineDb";
import { initializeBundledHymnDatabase } from "../lib/bundledHymns";
import { syncHymns } from "../lib/hymnSync";
import { usePublicText } from "../lib/publicText";
import { onPublicDataRefresh } from "../lib/publicDataRefresh";

const REQUEST_TIMEOUT_MS = 15_000;
let sharedHymns = null;
const publicRequests = new Map();

async function readBundledPublicData(path) {
  const filename = path === "/config"
    ? "config.json"
    : path === "/banners"
      ? "banners.json"
      : path === "/announcements"
        ? "announcements.json"
        : null;
  if (!filename) return null;
  try {
    const response = await fetch(`${import.meta.env?.BASE_URL || "/"}offline/${filename}`);
    if (!response.ok) return null;
    const value = await response.json();
    return path === "/config" ? value : value;
  } catch {
    return null;
  }
}

async function readCachedData(path) {
  if (path === "/hymns") {
    await initializeBundledHymnDatabase();
    const hymns = await getCachedHymns();
    if (hymns.length) return hymns;
  }
  const cached = await cacheRead(path);
  if (cached !== null) return cached;
  return readBundledPublicData(path);
}

async function fetchPublicData(path) {
  if (publicRequests.has(path)) return publicRequests.get(path);
  const request = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      return await api(path, { signal: controller.signal });
    } finally {
      clearTimeout(timeout);
    }
  })();
  publicRequests.set(path, request);
  try {
    return await request;
  } finally {
    publicRequests.delete(path);
  }
}

function isNetworkError(error) {
  return error instanceof TypeError
    || ["AbortError", "TimeoutError"].includes(error?.name)
    || /failed to fetch|networkerror|load failed|timed out/i.test(error?.message || "");
}

export function usePublicData(path, key, initialValue) {
  const t = usePublicText();
  const hasSharedHymns = path === "/hymns" && sharedHymns !== null;
  const [data, setData] = useState(() => hasSharedHymns ? sharedHymns : initialValue);
  const [loading, setLoading] = useState(() => !hasSharedHymns);
  const [error, setError] = useState("");
  const hasLoaded = useRef(hasSharedHymns);

  const updateData = useCallback((value) => {
    if (path === "/hymns" && Array.isArray(value)) sharedHymns = value;
    setData(value);
  }, [path]);

  const load = useCallback(async (syncHymnsManually = false) => {
    if (path !== "/hymns" && !hasLoaded.current) setLoading(true);
    setError("");
    let cached = null;
    try {
      cached = await readCachedData(path);
      if (cached !== null) {
        updateData(cached);
        setLoading(false);
      }

      if (path === "/hymns") {
        let hymns = Array.isArray(cached) ? cached : sharedHymns || [];
        if (syncHymnsManually) {
          await syncHymns({ force: true });
          hymns = await getCachedHymns();
        }
        updateData(hymns);
        setError(hymns.length ? "" : (navigator.onLine ? t("status.manualSync") : ""));
        return;
      }

      if (!navigator.onLine) {
        setError("");
        return;
      }

      const result = await fetchPublicData(path);
      const value = result[key] ?? initialValue;
      updateData(value);
      await cacheWrite(path, value);
    } catch (requestError) {
      if (isNetworkError(requestError) || !navigator.onLine) {
        if (cached !== null) {
          updateData(cached);
          setError("");
        } else {
          setError("");
        }
      } else {
        setError(requestError.message);
      }
    } finally {
      setLoading(false);
      hasLoaded.current = true;
    }
  }, [path, key, t, updateData]);

  const reload = useCallback(() => load(path === "/hymns"), [load, path]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (path === "/hymns") return undefined;
    const refresh = () => {
      if (navigator.onLine) void load();
    };
    return onPublicDataRefresh(refresh);
  }, [load, path]);
  useEffect(() => {
    if (path !== "/hymns") return undefined;
    const refresh = () => {
      getCachedHymns()
        .then((hymns) => {
          sharedHymns = hymns;
          setData(hymns);
          setError(hymns.length ? "" : t("status.manualSync"));
        })
        .catch((requestError) => setError(requestError.message));
    };
    window.addEventListener("hymnsync", refresh);
    return () => window.removeEventListener("hymnsync", refresh);
  }, [path, t]);
  return { data, setData, loading, error, reload };
}
