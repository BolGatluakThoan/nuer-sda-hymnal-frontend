import test from "node:test";
import assert from "node:assert/strict";
import { getHymnNotificationId } from "../src/lib/notifications.js";

test("a new hymn revision gets a distinct notification from a previously read song number", () => {
  const previous = getHymnNotificationId({ _id: "old-hymn", songNumber: 12, updatedAt: "2026-11-01T10:00:00.000Z" });
  const added = getHymnNotificationId({ _id: "new-hymn", songNumber: 12, updatedAt: "2026-11-30T10:00:00.000Z" });

  assert.notEqual(added, previous);
  assert.notEqual(added, "hymn_12");
});

test("editing a hymn creates a notification for its new revision", () => {
  const before = getHymnNotificationId({ _id: "hymn-id", songNumber: 12, updatedAt: "2026-11-01T10:00:00.000Z" });
  const after = getHymnNotificationId({ _id: "hymn-id", songNumber: 12, updatedAt: "2026-11-30T10:00:00.000Z" });

  assert.notEqual(after, before);
});
