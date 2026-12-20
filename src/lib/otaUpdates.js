import { Capacitor } from "@capacitor/core";
import { CapacitorUpdater } from "@capgo/capacitor-updater";

const RELEASES_URL = "https://api.github.com/repos/BolGatluakThoan/nuer-sda-hymnal-frontend/releases?per_page=100";
const MANIFEST_MARKER = /<!-- NUER_SDA_HYMNAL_OTA_MANIFEST:([A-Za-z0-9+/=]+) -->/;
let appReadyPromise;

function decodeBase64Json(encoded) {
  const bytes = Uint8Array.from(atob(encoded), (character) => character.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function compareVersions(left, right) {
  const parse = (value) => {
    if (typeof value !== "string" || !/^\d+(?:\.\d+){0,2}$/.test(value)) {
      throw new Error("The OTA manifest contains an invalid native version.");
    }
    return value.split(".").map(Number);
  };
  const a = parse(left);
  const b = parse(right);
  for (let index = 0; index < 3; index += 1) {
    const difference = (a[index] || 0) - (b[index] || 0);
    if (difference) return difference;
  }
  return 0;
}

function currentBuildNumber(version) {
  const match = typeof version === "string" ? version.match(/\+ota\.(\d+)$/) : null;
  return match ? Number(match[1]) : 0;
}

export function parseOtaRelease(release) {
  if (!release || typeof release.body !== "string") return null;
  const match = release.body.match(MANIFEST_MARKER);
  if (!match) return null;

  const manifest = decodeBase64Json(match[1]);
  if (
    manifest?.schemaVersion !== 1
    || !Number.isSafeInteger(manifest.buildNumber)
    || manifest.buildNumber < 1
    || manifest.bundleVersion !== `${manifest.minNativeVersion}+ota.${manifest.buildNumber}`
    || release.tag_name !== `ota-${manifest.buildNumber}`
    || typeof manifest.minNativeVersion !== "string"
    || typeof manifest.bundleAsset !== "string"
    || manifest.bundleAsset !== manifest.bundleAsset.split(/[\\/]/).pop()
    || typeof manifest.checksum !== "string"
    || !manifest.checksum
    || typeof manifest.sessionKey !== "string"
    || !manifest.sessionKey
    || typeof manifest.releaseNotes !== "string"
  ) {
    throw new Error("The GitHub release contains an invalid OTA manifest.");
  }

  compareVersions(manifest.minNativeVersion, manifest.minNativeVersion);
  const asset = release.assets?.find(({ name }) => name === manifest.bundleAsset);
  if (!asset || typeof asset.browser_download_url !== "string") {
    throw new Error("The OTA bundle listed in the manifest is missing from this release.");
  }

  const assetUrl = new URL(asset.browser_download_url);
  const expectedAssetPath = `/BolGatluakThoan/nuer-sda-hymnal-frontend/releases/download/${release.tag_name}/${manifest.bundleAsset}`;
  if (
    assetUrl.protocol !== "https:"
    || assetUrl.hostname !== "github.com"
    || assetUrl.pathname !== expectedAssetPath
  ) {
    throw new Error("The OTA bundle URL must match this HTTPS GitHub release.");
  }

  return { ...manifest, downloadUrl: assetUrl.href };
}

export function findLatestOtaRelease(releases) {
  if (!Array.isArray(releases)) throw new Error("GitHub returned an invalid release list.");
  for (const release of releases) {
    if (release.draft || release.prerelease) continue;
    const manifest = parseOtaRelease(release);
    if (manifest) return manifest;
  }
  return null;
}

export function isOtaUpdateAvailable(manifest, currentBundleVersion, nativeVersion) {
  if (!manifest || compareVersions(nativeVersion, manifest.minNativeVersion) < 0) return false;
  return manifest.buildNumber > currentBuildNumber(currentBundleVersion);
}

export async function checkForOtaUpdate({
  platform = Capacitor.getPlatform(),
  fetchImpl = fetch,
  updater = CapacitorUpdater,
  releaseUrl = RELEASES_URL,
} = {}) {
  if (platform !== "android") return null;

  const response = await fetchImpl(releaseUrl, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!response.ok) {
    throw new Error(`GitHub update check failed (${response.status}).`);
  }

  const releases = await response.json();
  const manifest = findLatestOtaRelease(releases);
  if (!manifest) return null;

  const current = await updater.current();
  if (!isOtaUpdateAvailable(manifest, current.bundle?.version, current.native)) return null;
  return manifest;
}

export async function downloadOtaUpdate(update, updater = CapacitorUpdater) {
  if (!update?.downloadUrl || !update.bundleVersion || !update.checksum || !update.sessionKey) {
    throw new Error("The OTA update is missing required verification details.");
  }
  return updater.download({
    url: update.downloadUrl,
    version: update.bundleVersion,
    checksum: update.checksum,
    sessionKey: update.sessionKey,
  });
}

export async function activateOtaUpdate(bundleId, updater = CapacitorUpdater) {
  if (!bundleId) throw new Error("The downloaded OTA bundle has no identifier.");
  const current = await updater.current();
  const previousBundleId = current.bundle?.id;
  if (!previousBundleId) throw new Error("The current bundle could not be identified for recovery.");
  await updater.next({ id: bundleId });
  try {
    await updater.reload();
  } catch (reloadError) {
    try {
      await updater.next({ id: previousBundleId });
    } catch (recoveryError) {
      throw new Error(`Update reload failed (${reloadError.message}); restoring the previous bundle also failed (${recoveryError.message}).`);
    }
    throw reloadError;
  }
}

export function notifyOtaAppReady({
  platform = Capacitor.getPlatform(),
  updater = CapacitorUpdater,
} = {}) {
  if (platform !== "android") return Promise.resolve(null);
  if (!appReadyPromise) appReadyPromise = updater.notifyAppReady();
  return appReadyPromise;
}
