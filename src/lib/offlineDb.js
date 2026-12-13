import Dexie from "dexie";

export const offlineDb = new Dexie("nuer-hymnal-cache");

offlineDb.version(1).stores({
  cache: ":id",
});

offlineDb.version(2).stores({
  cache: ":id",
  hymns: "&_id,&songNumber,category,isArchived,updatedAt",
  snapshotHymns: "&_id,&songNumber,category,isArchived,updatedAt",
  preferences: "&key",
  bookmarks: "&hymnId,createdAt",
  syncState: "&key",
  pendingOps: "++id,type,createdAt",
  media: "&url,hymnId,type,downloadedAt",
}).upgrade(async (transaction) => {
  const cachedHymns = await transaction.table("cache").get("/hymns");
  if (Array.isArray(cachedHymns)) {
    const records = cachedHymns.filter((hymn) => hymn?._id);
    if (records.length) await transaction.table("hymns").bulkPut(records);
  }
});

export async function cacheRead(key) {
  const value = await offlineDb.cache.get(key);
  return value ?? null;
}

export async function cacheWrite(key, value) {
  await offlineDb.cache.put(value, key);
  if (key === "/hymns" && Array.isArray(value)) {
    const records = value.filter((hymn) => hymn?._id);
    if (records.length) await offlineDb.hymns.bulkPut(records);
  }
}

export async function getCachedHymns() {
  return offlineDb.hymns.orderBy("songNumber").toArray();
}

export async function getCachedHymnById(id) {
  return offlineDb.hymns.get(String(id));
}

export async function getCachedHymnByNumber(songNumber) {
  return offlineDb.hymns.where("songNumber").equals(songNumber).first();
}

export async function upsertCachedHymns(hymns) {
  const records = hymns.filter((hymn) => hymn?._id);
  if (records.length) await offlineDb.hymns.bulkPut(records);
}

export async function stageSnapshotHymns(hymns) {
  const records = hymns.filter((hymn) => hymn?._id);
  if (records.length) await offlineDb.snapshotHymns.bulkPut(records);
}

export async function activateSnapshot(snapshotState) {
  await offlineDb.transaction(
    "rw",
    offlineDb.hymns,
    offlineDb.snapshotHymns,
    offlineDb.syncState,
    async () => {
      const snapshot = await offlineDb.snapshotHymns.toArray();
      await offlineDb.hymns.clear();
      if (snapshot.length) await offlineDb.hymns.bulkPut(snapshot);
      await offlineDb.snapshotHymns.clear();
      await offlineDb.syncState.put(snapshotState);
    },
  );
}

export async function applyHymnSyncPage(changes, nextCursor, lastSyncedAt) {
  const upserts = changes.filter((change) => change.type === "upsert").map((change) => change.hymn);
  const removals = changes.filter((change) => change.type === "remove").map((change) => change.hymnId);
  await offlineDb.transaction("rw", offlineDb.hymns, offlineDb.syncState, async () => {
    if (upserts.length) {
      await offlineDb.hymns.bulkDelete(upserts.map((hymn) => String(hymn._id)));
    }
    if (upserts.length) await offlineDb.hymns.bulkPut(upserts);
    if (removals.length) await offlineDb.hymns.bulkDelete(removals.map(String));
    await offlineDb.syncState.put({
      key: "hymns",
      snapshotComplete: true,
      cursor: nextCursor,
      lastSyncedAt,
    });
  });
}

export async function removeCachedHymns(ids) {
  if (ids.length) await offlineDb.hymns.bulkDelete(ids.map(String));
}

export async function getOfflineRecord(table, key) {
  if (!["preferences", "bookmarks", "syncState", "media"].includes(table)) {
    throw new Error(`Unsupported offline data table: ${table}`);
  }
  return offlineDb.table(table).get(key);
}

export async function putOfflineRecord(table, value) {
  if (!["preferences", "bookmarks", "syncState", "media"].includes(table)) {
    throw new Error(`Unsupported offline data table: ${table}`);
  }
  await offlineDb.table(table).put(value);
}

export async function removeOfflineRecord(table, key) {
  if (!["preferences", "bookmarks", "syncState", "media"].includes(table)) {
    throw new Error(`Unsupported offline data table: ${table}`);
  }
  await offlineDb.table(table).delete(key);
}

export async function queueOfflineOperation(operation) {
  return offlineDb.pendingOps.add({
    ...operation,
    createdAt: new Date().toISOString(),
  });
}

export async function listPendingOperations() {
  return offlineDb.pendingOps.orderBy("id").toArray();
}

export async function removePendingOperation(id) {
  await offlineDb.pendingOps.delete(id);
}
