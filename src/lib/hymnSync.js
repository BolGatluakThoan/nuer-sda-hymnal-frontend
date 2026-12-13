import { api } from "./api.js";
import {
  activateSnapshot,
  applyHymnSyncPage,
  getCachedHymns,
  getOfflineRecord,
  stageSnapshotHymns,
  putOfflineRecord,
} from "./offlineDb.js";
import { reconcileHymnReferences } from "./preferences.js";
import { initializeBundledHymnDatabase } from "./bundledHymns.js";

const EMPTY_CURSOR = "000000000000000000000000";
const PAGE_SIZE = 100;
const CHECK_INTERVAL_MS = 30_000;
const REQUEST_TIMEOUT_MS = 15_000;
const listeners = new Set();
let activeSync = null;
let activeRequestController = null;
let lastCheckAt = 0;
let syncStatus = {
  online: typeof navigator === "undefined" || navigator.onLine,
  phase: "idle",
  error: "",
  lastSyncedAt: null,
  loaded: 0,
  changed: 0,
};

function publishStatus(patch) {
  syncStatus = {
    ...syncStatus,
    ...patch,
    online: typeof navigator === "undefined" || navigator.onLine,
  };
  listeners.forEach((listener) => listener({ ...syncStatus }));
}

function announceHymnsUpdated() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("hymnsync"));
}

function validateCursor(cursor, fieldName) {
  if (typeof cursor !== "string" || !/^[a-f\d]{24}$/i.test(cursor)) {
    throw new Error(`The synchronization server returned an invalid ${fieldName}.`);
  }
}

async function syncApi(path) {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    const error = new Error("The browser went offline during synchronization.");
    error.name = "AbortError";
    throw error;
  }
  const controller = new AbortController();
  activeRequestController = controller;
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await api(path, { signal: controller.signal });
  } finally {
    clearTimeout(timeout);
    if (activeRequestController === controller) activeRequestController = null;
  }
}

function validateSyncPage(page, expectedField, previousCursor) {
  if (!page || !Array.isArray(page[expectedField]) || typeof page.hasMore !== "boolean") {
    throw new Error("The synchronization server returned an invalid page.");
  }
  validateCursor(page.nextCursor, "page cursor");
  if (page.hasMore && page.nextCursor === previousCursor) {
    throw new Error("Synchronization did not advance to the next page.");
  }
}

async function downloadInitialSnapshot(savedState) {
  const existingHymns = await getCachedHymns();
  if (existingHymns.length) reconcileHymnReferences(existingHymns);
  let baseCursor = savedState?.snapshotBaseCursor;
  let snapshotCursor = savedState?.snapshotCursor || EMPTY_CURSOR;
  let loaded = savedState?.snapshotLoaded || 0;

  if (!baseCursor) {
    const status = await syncApi("/sync/status");
    validateCursor(status.cursor, "snapshot cursor");
    baseCursor = status.cursor;
    await putOfflineRecord("syncState", {
      key: "hymns",
      snapshotComplete: false,
      snapshotBaseCursor: baseCursor,
      snapshotCursor,
      snapshotLoaded: loaded,
    });
  }

  for (;;) {
    publishStatus({ phase: "snapshot", loaded, changed: 0 });
    const page = await syncApi(`/sync/snapshot?after=${snapshotCursor}&limit=${PAGE_SIZE}`);
    validateSyncPage(page, "hymns", snapshotCursor);
    if (page.hymns.some((hymn) => !hymn?._id || !Number.isInteger(hymn.songNumber))) {
      throw new Error("The synchronization server returned an invalid hymn.");
    }
    await stageSnapshotHymns(page.hymns);
    loaded += page.hymns.length;
    snapshotCursor = page.nextCursor;

    if (!page.hasMore) {
      await activateSnapshot({
        key: "hymns",
        snapshotComplete: true,
        cursor: baseCursor,
        lastSyncedAt: null,
      });
      reconcileHymnReferences(await getCachedHymns());
      announceHymnsUpdated();
      return { key: "hymns", snapshotComplete: true, cursor: baseCursor, lastSyncedAt: null };
    }

    if (!page.hymns.length) throw new Error("The synchronization server returned an empty page with more results.");
    await putOfflineRecord("syncState", {
      key: "hymns",
      snapshotComplete: false,
      snapshotBaseCursor: baseCursor,
      snapshotCursor,
      snapshotLoaded: loaded,
    });
    publishStatus({ phase: "snapshot", loaded });
  }
}

async function downloadChanges(state, serverCursor) {
  let cursor = state.cursor || EMPTY_CURSOR;
  let changed = 0;
  let recoveredFromNumberConflict = false;
  if (cursor === serverCursor) return { cursor, changed };

  for (;;) {
    publishStatus({ phase: "changes", changed });
    const page = await syncApi(`/sync/changes?since=${cursor}&limit=${PAGE_SIZE}`);
    validateSyncPage(page, "changes", cursor);
    for (const change of page.changes) {
      if (change?.type === "upsert") {
        if (!change.hymn?._id || !Number.isInteger(change.hymn.songNumber)) {
          throw new Error("The synchronization server returned an invalid hymn change.");
        }
      } else if (change?.type !== "remove" || typeof change.hymnId !== "string") {
        throw new Error("The synchronization server returned an invalid hymn change.");
      }
    }

    try {
      await applyHymnSyncPage(page.changes, page.nextCursor, new Date().toISOString());
    } catch (error) {
      const hasNumberConflict = error?.name === "BulkError"
        && error.failures?.some((failure) => failure?.name === "ConstraintError");
      if (!hasNumberConflict || recoveredFromNumberConflict) throw error;

      state = await downloadInitialSnapshot();
      cursor = state.cursor;
      recoveredFromNumberConflict = true;
      changed = 0;
      if (cursor === serverCursor) return { cursor, changed };
      continue;
    }
    reconcileHymnReferences(await getCachedHymns());
    cursor = page.nextCursor;
    changed += page.changes.length;
    announceHymnsUpdated();
    publishStatus({ phase: "changes", changed });
    if (!page.hasMore) return { cursor, changed };
  }
}

async function runSync() {
  publishStatus({ phase: "checking" });
  await initializeBundledHymnDatabase();
  let state = await getOfflineRecord("syncState", "hymns");
  if (!state?.snapshotComplete) state = await downloadInitialSnapshot(state);

  const serverStatus = await syncApi("/sync/status");
  validateCursor(serverStatus.cursor, "change cursor");
  const result = await downloadChanges(state, serverStatus.cursor);
  const lastSyncedAt = new Date().toISOString();
  state = {
    key: "hymns",
    snapshotComplete: true,
    cursor: result.cursor,
    lastSyncedAt,
    bundleFormatVersion: state.bundleFormatVersion,
    bundleExportedAt: state.bundleExportedAt,
    bundleHymnCount: state.bundleHymnCount,
  };
  await putOfflineRecord("syncState", state);
  publishStatus({
    phase: "idle",
    error: "",
    lastSyncedAt,
    changed: result.changed,
    loaded: 0,
  });
  return { ...syncStatus };
}

export function getHymnSyncStatus() {
  return { ...syncStatus };
}

export function subscribeToHymnSync(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function markHymnSyncOffline() {
  activeRequestController?.abort();
  publishStatus({ phase: "offline", error: "network" });
}

export function syncHymns({ force = false } = {}) {
  const isOnline = typeof navigator === "undefined" || navigator.onLine;
  if (!isOnline) {
    publishStatus({ phase: "offline", error: "network" });
    return Promise.resolve({ ...syncStatus });
  }
  if (activeSync) return activeSync;
  if (!force && Date.now() - lastCheckAt < CHECK_INTERVAL_MS) {
    return Promise.resolve({ ...syncStatus });
  }

  lastCheckAt = Date.now();
  activeSync = runSync()
    .catch((error) => {
      const online = typeof navigator === "undefined" || navigator.onLine;
      const networkError = error instanceof TypeError
        || ["AbortError", "TimeoutError"].includes(error?.name)
        || /failed to fetch|networkerror|load failed/i.test(error?.message || "")
        || !online;
      publishStatus({
        phase: online ? "error" : "offline",
        error: networkError ? (online ? "network" : "") : error.message,
      });
      throw error;
    })
    .finally(() => { activeSync = null; });
  return activeSync;
}
