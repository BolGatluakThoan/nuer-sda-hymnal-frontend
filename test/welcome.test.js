import test from "node:test";
import assert from "node:assert/strict";
import { markWelcomeSeen, shouldShowWelcome, welcomeSeenKey } from "../src/lib/welcome.js";

function createStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) || null,
    setItem: (key, value) => values.set(key, value),
  };
}

test("welcome is shown on first entry when enabled, then stays dismissed for the tab", () => {
  const storage = createStorage();
  const config = { welcomePage: { showWelcomePage: true } };

  assert.equal(shouldShowWelcome(config, storage), true);
  markWelcomeSeen(storage);
  assert.equal(storage.getItem(welcomeSeenKey), "true");
  assert.equal(shouldShowWelcome(config, storage), false);
});

test("welcome is not shown when disabled", () => {
  assert.equal(shouldShowWelcome({ welcomePage: { showWelcomePage: false } }, createStorage()), false);
});
