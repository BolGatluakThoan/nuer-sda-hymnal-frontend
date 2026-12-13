export function getHymnNotificationId(hymn) {
  const identity = hymn._id || hymn.songNumber;
  const revision = hymn.updatedAt || hymn.metadata?.updatedAt || hymn.createdAt || "undated";
  return `hymn_${identity}_${revision}`;
}
