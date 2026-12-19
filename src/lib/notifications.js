export function getHymnNotificationId(hymn) {
  const identity = hymn._id || hymn.songNumber;
  const revision = hymn.updatedAt || hymn.metadata?.updatedAt || hymn.createdAt || "undated";
  return `hymn_${identity}_${revision}`;
}

export function getAnnouncementNotificationId(announcement) {
  const revision = announcement.updatedAt || announcement.createdAt || "undated";
  return `ann_${announcement.id}_${revision}`;
}

export function initializeNotificationBaseline(preferences, notifications) {
  if (preferences.notificationBaselineInitialized) return preferences;
  return {
    ...preferences,
    notificationBaselineInitialized: true,
    readNotificationIds: [...new Set([
      ...(preferences.readNotificationIds || []),
      ...notifications.map((notification) => notification.id),
    ])],
  };
}
