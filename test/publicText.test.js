import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { getPublicText, PUBLIC_TEXT_DEFAULTS, PUBLIC_TEXT_FIELDS } from "../src/lib/publicText.js";

test("blank public translations use the existing English default", () => {
  assert.equal(getPublicText({ "nav.home": "  " }, "nav.home"), "Home");
});

test("public translations support dynamic values", () => {
  assert.equal(
    getPublicText({ "playlist.deleteAria": "Delete {{name}}" }, "playlist.deleteAria", { name: "Songs" }),
    "Delete Songs",
  );
  assert.equal(getPublicText({}, "nav.returnToHymn", { number: 12 }), "Return to hymn 12");
  assert.equal(getPublicText({}, "projection.selectVerse"), "Go to verse");
});

test("public text keys are unique and every referenced key has a default", async () => {
  const keys = PUBLIC_TEXT_FIELDS.map(([, key]) => key);
  assert.equal(new Set(keys).size, keys.length, "translation keys must be unique");

  const sourceRoot = fileURLToPath(new URL("../src", import.meta.url));
  const sourceFiles = [];
  async function collectFiles(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) await collectFiles(path);
      else if (/\.(js|jsx)$/.test(entry.name)) sourceFiles.push(path);
    }
  }
  await collectFiles(sourceRoot);

  const referenced = new Set();
  for (const path of sourceFiles) {
    const source = await readFile(path, "utf8");
    for (const match of source.matchAll(/\bt\("([^"]+)"/g)) referenced.add(match[1]);
  }
  assert.deepEqual(
    [...referenced].filter((key) => !Object.hasOwn(PUBLIC_TEXT_DEFAULTS, key)),
    [],
    "every translated label used by the app must have a default",
  );
});
