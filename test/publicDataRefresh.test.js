import assert from "node:assert/strict";
import { test } from "node:test";
import { onPublicDataRefresh, requestPublicDataRefresh } from "../src/lib/publicDataRefresh.js";

test("public data refresh notifications reach subscribers and can be unsubscribed", () => {
  const originalWindow = globalThis.window;
  globalThis.window = new EventTarget();
  let refreshes = 0;
  const unsubscribe = onPublicDataRefresh(() => { refreshes += 1; });

  try {
    requestPublicDataRefresh();
    assert.equal(refreshes, 1);
    unsubscribe();
    requestPublicDataRefresh();
    assert.equal(refreshes, 1);
  } finally {
    unsubscribe();
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});
