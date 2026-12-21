import { Capacitor } from "@capacitor/core";
import {
  offlineDb,
  getCachedHymns,
} from "./offlineDb.js";
import { reconcileHymnReferences } from "./preferences.js";

const BUNDLE_FORMAT_VERSION = 1;
const EMPTY_CURSOR = "000000000000000000000000";
const BASE_URL = import.meta.env?.BASE_URL || "/";
const MANIFEST_URL = `${BASE_URL}offline/hymns-manifest-v${BUNDLE_FORMAT_VERSION}.json`;
let initializationPromise = null;
let manifestPromise = null;
let bundlePromise = null;

const isValidCursor = (cursor) => typeof cursor === "string" && /^[a-f\d]{24}$/i.test(cursor);
const compareCursors = (left, right) => {
  const first = left.toLowerCase();
  const second = right.toLowerCase();
  return first === second ? 0 : first > second ? 1 : -1;
};

function validateManifest(manifest) {
  if (
    manifest?.formatVersion !== BUNDLE_FORMAT_VERSION
    || !isValidCursor(manifest.cursor)
    || !Number.isInteger(manifest.hymnCount)
    || manifest.hymnCount < 1
    || !Number.isFinite(Date.parse(manifest.exportedAt))
    || manifest.file !== `hymns-v${BUNDLE_FORMAT_VERSION}.json`
  ) {
    throw new Error("The bundled hymn database manifest is invalid or unsupported.");
  }
}

function validateBundle(manifest, bundle) {
  validateManifest(manifest);
  if (
    bundle?.formatVersion !== manifest.formatVersion
    || bundle.cursor !== manifest.cursor
    || bundle.exportedAt !== manifest.exportedAt
    || bundle.hymnCount !== manifest.hymnCount
    || !Array.isArray(bundle.hymns)
    || bundle.hymns.length !== manifest.hymnCount
  ) {
    throw new Error("The bundled hymn database does not match its manifest.");
  }

  const ids = new Set();
  const numbers = new Set();
  for (const hymn of bundle.hymns) {
    if (
      !/^[a-f\d]{24}$/i.test(String(hymn?._id || ""))
      || !Number.isInteger(hymn.songNumber)
      || hymn.songNumber < 1
      || typeof hymn.title !== "string"
      || !hymn.title.trim()
      || hymn.isArchived === true
      || ids.has(String(hymn._id))
      || numbers.has(hymn.songNumber)
    ) {
      throw new Error("The bundled hymn database contains an invalid or duplicate hymn.");
    }
    ids.add(String(hymn._id));
    numbers.add(hymn.songNumber);
  }
}

function shouldInstallBundle(manifest, state, hymnCount) {
  if (!state) return hymnCount === 0;
  const localCursor = state.snapshotComplete
    ? state.cursor
    : state.snapshotBaseCursor || state.cursor;
  if (!isValidCursor(localCursor)) return hymnCount === 0;

  const cursorOrder = compareCursors(manifest.cursor, localCursor);
  if (cursorOrder !== 0) return cursorOrder > 0;

  const localTimestamps = [state.bundleExportedAt, state.lastSyncedAt]
    .map((value) => Date.parse(value || ""))
    .filter(Number.isFinite);
  if (!localTimestamps.length) return hymnCount === 0 || !state.snapshotComplete;
  return Date.parse(manifest.exportedAt) > Math.max(...localTimestamps);
}

function getPreloadedBundle() {
  const preloaded = typeof window === "undefined"
    ? null
    : window.__NUER_SDA_HYMN_BUNDLE__;
  if (!preloaded) return null;
  validateBundle(preloaded.manifest, preloaded.bundle);
  return preloaded;
}

export function getPreloadedHymns() {
  const preloadedBundle = getPreloadedBundle();
  if (preloadedBundle) return preloadedBundle.bundle.hymns;

  const preview = typeof window === "undefined"
    ? null
    : window.__NUER_SDA_HYMN_PREVIEW__;
  if (!Array.isArray(preview) || !preview.length) return null;

  const ids = new Set();
  const numbers = new Set();
  for (const hymn of preview) {
    if (
      !/^[a-f\d]{24}$/i.test(String(hymn?._id || ""))
      || !Number.isInteger(hymn.songNumber)
      || hymn.songNumber < 1
      || typeof hymn.title !== "string"
      || !hymn.title.trim()
      || ids.has(String(hymn._id))
      || numbers.has(hymn.songNumber)
    ) {
      throw new Error("The preloaded hymn preview contains an invalid or duplicate hymn.");
    }
    ids.add(String(hymn._id));
    numbers.add(hymn.songNumber);
  }
  return preview;
}

export async function installBundledHymnDatabase(manifest, bundle) {
  validateBundle(manifest, bundle);
  return offlineDb.transaction(
    "rw",
    offlineDb.hymns,
    offlineDb.snapshotHymns,
    offlineDb.syncState,
    async () => {
      const hymnCount = await offlineDb.hymns.count();
      const state = await offlineDb.syncState.get("hymns");
      if (!shouldInstallBundle(manifest, state, hymnCount)) return false;

      await offlineDb.hymns.clear();
      await offlineDb.hymns.bulkPut(bundle.hymns);
      await offlineDb.snapshotHymns.clear();
      await offlineDb.syncState.put({
        key: "hymns",
        snapshotComplete: true,
        cursor: manifest.cursor,
        lastSyncedAt: null,
        bundleFormatVersion: manifest.formatVersion,
        bundleExportedAt: manifest.exportedAt,
        bundleHymnCount: manifest.hymnCount,
      });
      return true;
    },
  );
}

async function bundleNeedsInstall(manifest) {
  const [hymnCount, state] = await Promise.all([
    offlineDb.hymns.count(),
    offlineDb.syncState.get("hymns"),
  ]);
  return shouldInstallBundle(manifest, state, hymnCount);
}

async function fetchJson(url, label) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load the ${label} (${response.status}).`);
  return response.json();
}

function loadBundledManifest() {
  if (!manifestPromise) {
    manifestPromise = Promise.resolve(getPreloadedBundle()?.manifest)
      .then((manifest) => manifest || fetchJson(MANIFEST_URL, "bundled hymn database manifest"))
      .then((manifest) => {
        validateManifest(manifest);
        return manifest;
      })
      .catch((error) => {
        manifestPromise = null;
        throw error;
      });
  }
  return manifestPromise;
}

function loadBundledBundle(manifest) {
  if (!bundlePromise) {
    const preloadedBundle = getPreloadedBundle();
    const matchingPreloadedBundle = preloadedBundle
      && preloadedBundle.manifest.cursor === manifest.cursor
      && preloadedBundle.manifest.exportedAt === manifest.exportedAt
        ? preloadedBundle.bundle
        : null;
    bundlePromise = Promise.resolve(matchingPreloadedBundle)
      .then((bundle) => bundle || fetchJson(`${BASE_URL}offline/${manifest.file}`, "bundled hymn database"))
      .then((bundle) => {
        validateBundle(manifest, bundle);
        return bundle;
      })
      .catch((error) => {
        bundlePromise = null;
        throw error;
      });
  }
  return bundlePromise;
}

export async function readBundledHymnBundle() {
  const manifest = await loadBundledManifest();
  const bundle = await loadBundledBundle(manifest);
  return { manifest, bundle };
}

async function loadAndInstallBundle() {
  const manifest = await loadBundledManifest();
  if (!await bundleNeedsInstall(manifest)) return false;
  const bundle = await loadBundledBundle(manifest);
  const installed = await installBundledHymnDatabase(manifest, bundle);
  if (installed) reconcileHymnReferences(await getCachedHymns());
  return installed;
}

export function initializeBundledHymnDatabase() {
  if (Capacitor.getPlatform() !== "android") return Promise.resolve(false);
  if (!initializationPromise) {
    initializationPromise = loadAndInstallBundle().catch((error) => {
      initializationPromise = null;
      throw error;
    });
  }
  return initializationPromise;
}
