import assert from "node:assert/strict";
import test from "node:test";
import {
  activateOtaUpdate,
  checkForOtaUpdate,
  downloadOtaUpdate,
  findLatestOtaRelease,
  isOtaUpdateAvailable,
  parseOtaRelease,
} from "../src/lib/otaUpdates.js";
import { createOtaManifest, createReleaseBody } from "../scripts/create-ota-release.mjs";

function makeRelease(manifest) {
  return {
    tag_name: `ota-${manifest.buildNumber}`,
    body: createReleaseBody(manifest),
    assets: [{
      name: manifest.bundleAsset,
      browser_download_url: `https://github.com/BolGatluakThoan/nuer-sda-hymnal-frontend/releases/download/ota-${manifest.buildNumber}/${manifest.bundleAsset}`,
    }],
  };
}

function makeManifest(overrides = {}) {
  return {
    schemaVersion: 1,
    buildNumber: 14,
    bundleVersion: "1.5.0+ota.14",
    minNativeVersion: "1.5.0",
    bundleAsset: "nuer-sda-hymnal-ota-14.zip",
    checksum: "signed-checksum",
    sessionKey: "encrypted-session-key",
    releaseNotes: "Nuer frontend update: äë",
    ...overrides,
  };
}

test("release manifest parses notes and the matching signed GitHub asset", () => {
  const manifest = makeManifest();
  const parsed = parseOtaRelease(makeRelease(manifest));

  assert.equal(parsed.releaseNotes, manifest.releaseNotes);
  assert.equal(parsed.downloadUrl, makeRelease(manifest).assets[0].browser_download_url);
  assert.equal(parsed.sessionKey, manifest.sessionKey);
});

test("release without OTA metadata is ignored and invalid bundle URLs are rejected", () => {
  assert.equal(parseOtaRelease({ body: "APK release only", assets: [] }), null);
  assert.equal(findLatestOtaRelease([
    { body: "APK release only", assets: [] },
    makeRelease(makeManifest()),
  ]).bundleVersion, "1.5.0+ota.14");
  assert.equal(findLatestOtaRelease([
    { draft: true, body: createReleaseBody(makeManifest()), assets: makeRelease(makeManifest()).assets },
  ]), null);

  const release = makeRelease(makeManifest());
  release.assets[0].browser_download_url = "http://example.com/update.zip";
  assert.throws(() => parseOtaRelease(release), /HTTPS GitHub release/);
});

test("native compatibility and active bundle versions gate available updates", () => {
  const manifest = makeManifest();
  assert.equal(isOtaUpdateAvailable(manifest, "1.5.0+ota.13", "1.5.0"), true);
  assert.equal(isOtaUpdateAvailable(manifest, "1.5.0+ota.14", "1.5.0"), false);
  assert.equal(isOtaUpdateAvailable(manifest, "1.5.0+ota.13", "1.4.0"), false);
});

test("update checking is Android-only and download/activation use verified plugin APIs", async () => {
  let fetched = false;
  assert.equal(await checkForOtaUpdate({
    platform: "web",
    fetchImpl: async () => { fetched = true; },
  }), null);
  assert.equal(fetched, false);

  const manifest = makeManifest();
  const available = await checkForOtaUpdate({
    platform: "android",
    fetchImpl: async () => ({
      ok: true,
      json: async () => [
        { body: "Native APK release", assets: [] },
        makeRelease(manifest),
      ],
    }),
    updater: {
      current: async () => ({ bundle: { version: "1.5.0+ota.13" }, native: "1.5.0" }),
    },
  });
  assert.equal(available.bundleVersion, manifest.bundleVersion);

  const calls = [];
  const updater = {
    download: async (options) => { calls.push(["download", options]); return { id: "bundle-14" }; },
    current: async () => { calls.push(["current"]); return { bundle: { id: "builtin" } }; },
    next: async (options) => { calls.push(["next", options]); },
    reload: async () => { calls.push(["reload"]); },
  };
  const update = parseOtaRelease(makeRelease(makeManifest()));
  const bundle = await downloadOtaUpdate(update, updater);
  await activateOtaUpdate(bundle.id, updater);

  assert.deepEqual(calls, [
    ["download", {
      url: update.downloadUrl,
      version: update.bundleVersion,
      checksum: update.checksum,
      sessionKey: update.sessionKey,
    }],
    ["current"],
    ["next", { id: "bundle-14" }],
    ["reload"],
  ]);
});

test("failed OTA reload reschedules the previously active bundle", async () => {
  const scheduled = [];
  const updater = {
    current: async () => ({ bundle: { id: "previous-bundle" } }),
    next: async ({ id }) => { scheduled.push(id); },
    reload: async () => { throw new Error("reload failed"); },
  };

  await assert.rejects(activateOtaUpdate("new-bundle", updater), /reload failed/);
  assert.deepEqual(scheduled, ["new-bundle", "previous-bundle"]);
});

test("release manifest generation rejects unsigned/incomplete CLI output", () => {
  assert.throws(() => createOtaManifest({
    bundleOutput: { checksum: "checksum" },
    runNumber: "15",
    nativeVersion: "1.5.0",
    bundleAsset: "update.zip",
    releaseNotes: "Release",
  }), /session key/);
});

test("release manifest derives a SemVer OTA version and signs metadata from CLI output", () => {
  const manifest = createOtaManifest({
    bundleOutput: { checksum: "signed-checksum", session_key: "encrypted-session-key" },
    runNumber: "15",
    nativeVersion: "1.5.0",
    bundleAsset: "nuer-sda-hymnal-ota-15.zip",
    releaseNotes: "Nuer frontend update",
  });

  assert.equal(manifest.bundleVersion, "1.5.0+ota.15");
  assert.equal(parseOtaRelease(makeRelease(manifest)).checksum, "signed-checksum");
});
