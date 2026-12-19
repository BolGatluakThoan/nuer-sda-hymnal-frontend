import test from "node:test";
import assert from "node:assert/strict";
import { getAnnouncementNotificationId, getHymnNotificationId, initializeNotificationBaseline } from "../src/lib/notifications.js";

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

test("editing an announcement creates a notification for its new revision", () => {
  const before = getAnnouncementNotificationId({ id: "service", updatedAt: "2026-11-01T10:00:00.000Z" });
  const after = getAnnouncementNotificationId({ id: "service", updatedAt: "2026-11-30T10:00:00.000Z" });

  assert.notEqual(after, before);
});

test("the first notification baseline marks existing items read, without hiding later revisions", () => {
  const initial = initializeNotificationBaseline({ readNotificationIds: [] }, [{ id: "hymn_1_v1" }, { id: "ann_1" }]);
  assert.equal(initial.notificationBaselineInitialized, true);
  assert.deepEqual(initial.readNotificationIds, ["hymn_1_v1", "ann_1"]);

  const later = initializeNotificationBaseline(initial, [{ id: "hymn_1_v2" }]);
  assert.equal(later, initial);
  assert.deepEqual(later.readNotificationIds, ["hymn_1_v1", "ann_1"]);
});

test("an empty notification set still establishes the baseline", () => {
  const initial = initializeNotificationBaseline({ readNotificationIds: [] }, []);
  assert.equal(initial.notificationBaselineInitialized, true);
  assert.deepEqual(initial.readNotificationIds, []);
});
