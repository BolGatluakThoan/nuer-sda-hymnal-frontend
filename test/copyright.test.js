import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_COPYRIGHT_TEXT, formatCopyrightText } from "../src/lib/copyright.js";

test("copyright wording is prefixed with the supplied year", () => {
  assert.equal(formatCopyrightText(DEFAULT_COPYRIGHT_TEXT, 2026), "© 2026 All rights reserved.");
});

test("admin-provided Nuer wording keeps the current year prefix", () => {
  assert.equal(formatCopyrightText("Kuɔth wɛ̈t kuɔɔny", 2027), "© 2027 Kuɔth wɛ̈t kuɔɔny");
});

test("blank copyright wording hides the copyright line", () => {
  assert.equal(formatCopyrightText("   ", 2026), "");
});
