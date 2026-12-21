import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { copyBundledOfflineAssets } from "../scripts/prepare-ota-bundle.mjs";

test("OTA packaging embeds the full hymn catalog for first render", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "nuer-ota-"));
  const source = path.join(root, "source");
  const destination = path.join(root, "dist", "offline");
  try {
    await mkdir(path.join(root, "dist"), { recursive: true });
    await writeFile(path.join(root, "dist", "index.html"), "<html><head></head><body></body></html>");
    await mkdir(path.join(source, "media"), { recursive: true });
    for (const file of [
      "keyboard-config.json",
      "banners.json",
      "announcements.json",
    ]) {
      await writeFile(path.join(source, file), file);
    }
    await writeFile(path.join(source, "config.json"), JSON.stringify({
      config: { homepage: { featuredHymns: [1] } },
    }));
    const manifest = {
      formatVersion: 1,
      cursor: "111111111111111111111111",
      exportedAt: "2026-12-10T12:00:00.000Z",
      hymnCount: 41,
      file: "hymns-v1.json",
    };
    const bundle = {
      ...manifest,
      hymns: Array.from({ length: manifest.hymnCount }, (_, index) => ({
        _id: String(index + 1).padStart(24, "0"),
        songNumber: index + 1,
        title: `Hymn ${index + 1}`,
      })),
    };
    await writeFile(path.join(source, "hymns-manifest-v1.json"), JSON.stringify(manifest));
    await writeFile(path.join(source, "hymns-v1.json"), JSON.stringify(bundle));
    await writeFile(path.join(source, "media", "welcome-background.jpg"), "image");

    await copyBundledOfflineAssets({ source, destination });

    const bootstrapScript = await readFile(path.join(destination, "hymns-bootstrap.js"), "utf8");
    assert.match(bootstrapScript, /window\.__NUER_SDA_HYMN_BUNDLE__ =/);
    const preloaded = JSON.parse(bootstrapScript
      .replace("window.__NUER_SDA_HYMN_BUNDLE__ = ", "")
      .trim()
      .replace(/;$/, ""));
    assert.equal(preloaded.bundle.hymns.length, manifest.hymnCount);
    assert.equal(preloaded.bundle.hymns[40].songNumber, 41);
    assert.equal(
      JSON.parse(await readFile(path.join(destination, "hymns-v1.json"), "utf8")).hymns.length,
      manifest.hymnCount,
      "the separate offline catalog remains available",
    );
    assert.match(
      await readFile(path.join(root, "dist", "index.html"), "utf8"),
      /<script src="\/offline\/hymns-bootstrap\.js"><\/script>/,
    );
    assert.match(
      await readFile(path.join(root, "dist", "index.html"), "utf8"),
      /<link rel="preload" as="image" href="\/offline\/media\/welcome-background\.jpg">/,
    );
    assert.equal(await readFile(path.join(destination, "media", "welcome-background.jpg"), "utf8"), "image");

    await writeFile(
      path.join(source, "hymns-bootstrap.js"),
      `window.__NUER_SDA_HYMN_BUNDLE__ = ${JSON.stringify({ manifest, bundle })};\n`,
    );
    await rm(path.join(source, "hymns-v1.json"));
    const secondDestination = path.join(root, "second-dist", "offline");
    await mkdir(path.dirname(secondDestination), { recursive: true });
    await writeFile(path.join(root, "second-dist", "index.html"), "<html><head></head></html>");
    await copyBundledOfflineAssets({ source, destination: secondDestination });
    assert.equal(
      await readFile(path.join(secondDestination, "hymns-bootstrap.js"), "utf8"),
      bootstrapScript,
      "a build can recover its full catalog from the previous complete bootstrap",
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("OTA packaging fails clearly when the bundled offline catalog is incomplete", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "nuer-ota-"));
  try {
    await mkdir(path.join(root, "dist"), { recursive: true });
    await writeFile(path.join(root, "dist", "index.html"), "<html></html>");
    await mkdir(path.join(root, "source"), { recursive: true });
    await assert.rejects(copyBundledOfflineAssets({
      source: path.join(root, "source"),
      destination: path.join(root, "dist", "offline"),
    }));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
