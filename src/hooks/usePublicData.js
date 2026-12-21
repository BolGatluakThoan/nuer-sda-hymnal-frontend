import { useCallback, useEffect, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { api, isNetworkError } from "../lib/api";
import { cacheRead, cacheWrite, getCachedHymns } from "../lib/offlineDb";
import {
  getPreloadedHymns,
  initializeBundledHymnDatabase,
  readBundledHymnBundle,
} from "../lib/bundledHymns";
import { readBundledPublicData } from "../lib/bundledPublicData";
import { syncHymns } from "../lib/hymnSync";
import { usePublicText } from "../lib/publicText";
import { onPublicDataRefresh } from "../lib/publicDataRefresh";

const REQUEST_TIMEOUT_MS = 15_000;
let sharedHymns = Capacitor.getPlatform() === "android"
  ? getPreloadedHymns()
  : null;
let sharedHymnsAreBootstrap = sharedHymns !== null;
const sharedPublicData = new Map();
const publicRequests = new Map();

async function readCachedData(path, onHymnsReady) {
  if (path === "/hymns") {
    let hymns = await getCachedHymns();
    let bundledHymns = null;
    if (hymns.length) {
      onHymnsReady?.(hymns);
    } else if (Capacitor.getPlatform() === "android") {
      const { bundle } = await readBundledHymnBundle();
      bundledHymns = bundle.hymns;
      onHymnsReady?.(bundledHymns);
    }
    await initializeBundledHymnDatabase();
    hymns = await getCachedHymns();
    return hymns.length ? hymns : bundledHymns || [];
  }
  return cacheRead(path);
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

export function usePublicData(path, key, initialValue) {
  const t = usePublicText();
  const hasSharedHymns = path === "/hymns" && sharedHymns !== null;
  const hasSharedPublicData = path !== "/hymns" && sharedPublicData.has(path);
  const [data, setData] = useState(() => hasSharedHymns
    ? sharedHymns
    : hasSharedPublicData && !navigator.onLine ? sharedPublicData.get(path) : initialValue);
  const [loading, setLoading] = useState(() => !hasSharedHymns && !hasSharedPublicData);
  const [error, setError] = useState("");
  const hasLoaded = useRef(hasSharedHymns || hasSharedPublicData);

  const updateData = useCallback((value) => {
    if (path === "/hymns" && Array.isArray(value)) {
      sharedHymns = value;
      sharedHymnsAreBootstrap = false;
    } else if (value !== null && value !== undefined) sharedPublicData.set(path, value);
    setData(value);
  }, [path]);

  const load = useCallback(async (syncHymnsManually = false) => {
    if (path === "/hymns" && sharedHymns !== null && !syncHymnsManually) {
      if (sharedHymnsAreBootstrap) setData(sharedHymns);
      else updateData(sharedHymns);
      setLoading(false);
      setError(sharedHymns.length ? "" : t("status.manualSync"));
      hasLoaded.current = true;
      if (!sharedHymnsAreBootstrap) return;
    }
    if (path !== "/hymns" && !hasLoaded.current) setLoading(true);
    setError("");
    let cached = null;
    try {
      cached = await readCachedData(path, (hymns) => {
        updateData(hymns);
        setLoading(false);
      });
      if (cached === null) {
        cached = await readBundledPublicData(path, key);
        if (cached !== null) await cacheWrite(path, cached);
      }
      if (cached !== null) {
        if (!navigator.onLine) {
          updateData(cached);
          setLoading(false);
        } else if (path === "/hymns") {
          updateData(cached);
          setLoading(false);
        }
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
          sharedHymnsAreBootstrap = false;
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
