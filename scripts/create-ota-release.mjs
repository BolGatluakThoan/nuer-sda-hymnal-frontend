import { copyFile, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function parseNativeVersion(gradleFile) {
  const match = gradleFile.match(/versionName\s+"([^"]+)"/);
  if (!match) throw new Error("Could not read the Android versionName from build.gradle.");
  return match[1];
}

function safeReleaseNotes(message) {
  return String(message || "Frontend update").trim().replace(/--/g, "- -") || "Frontend update";
}

async function readJsonFile(filePath) {
  const contents = await readFile(filePath);
  const text = contents[0] === 0xff && contents[1] === 0xfe
    ? contents.toString("utf16le", 2)
    : contents.toString("utf8").replace(/^\uFEFF/, "");
  return JSON.parse(text);
}

export function createOtaManifest({ bundleOutput, runNumber, nativeVersion, bundleAsset, releaseNotes }) {
  const checksum = bundleOutput?.checksum;
  const sessionKey = bundleOutput?.sessionKey ?? bundleOutput?.ivSessionKey ?? bundleOutput?.session_key;
  if (!checksum || !sessionKey) {
    throw new Error("Capgo CLI output is missing the signed checksum or session key.");
  }
  const buildNumber = Number(runNumber);
  if (!Number.isSafeInteger(buildNumber) || buildNumber < 1) {
    throw new Error("The GitHub Actions run number must be a positive integer.");
  }
  if (typeof nativeVersion !== "string" || !/^\d+(?:\.\d+){0,2}$/.test(nativeVersion)) {
    throw new Error("The Android versionName must be numeric before an OTA release can be created.");
  }
  if (typeof bundleAsset !== "string" || !bundleAsset || bundleAsset !== path.basename(bundleAsset)) {
    throw new Error("The OTA bundle asset name is invalid.");
  }

  return {
    schemaVersion: 1,
    buildNumber,
    bundleVersion: `${nativeVersion}+ota.${buildNumber}`,
    minNativeVersion: nativeVersion,
    bundleAsset,
    checksum,
    sessionKey,
    releaseNotes: safeReleaseNotes(releaseNotes),
  };
}

export function createReleaseBody(manifest) {
  const notes = manifest.releaseNotes;
  const encoded = Buffer.from(JSON.stringify(manifest), "utf8").toString("base64");
  return `${notes}\n\n<!-- NUER_SDA_HYMNAL_OTA_MANIFEST:${encoded} -->\n`;
}

async function main() {
  const [bundleOutputPath, bundleArchivePath] = process.argv.slice(2);
  const runnerTemp = process.env.RUNNER_TEMP;
  if (!bundleOutputPath || !bundleArchivePath || !runnerTemp || !process.env.GITHUB_EVENT_PATH) {
    throw new Error("Expected Capgo output JSON, archive path, RUNNER_TEMP, and GitHub event data.");
  }

  const bundleOutput = await readJsonFile(bundleOutputPath);
  const runNumber = process.env.GITHUB_RUN_NUMBER;
  const bundleAsset = `nuer-sda-hymnal-ota-${runNumber}.zip`;
  const nativeVersion = parseNativeVersion(
    await readFile(path.join(projectRoot, "android", "app", "build.gradle"), "utf8"),
  );
  const event = await readJsonFile(process.env.GITHUB_EVENT_PATH);
  const notes = event.head_commit?.message || `Frontend update ${runNumber}`;
  const manifest = createOtaManifest({
    bundleOutput,
    runNumber,
    nativeVersion,
    bundleAsset,
    releaseNotes: notes,
  });

  const outputArchive = path.join(runnerTemp, bundleAsset);
  const outputBody = path.join(runnerTemp, "ota-release-body.md");
  await copyFile(bundleArchivePath, outputArchive);
  await writeFile(outputBody, createReleaseBody(manifest), "utf8");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
