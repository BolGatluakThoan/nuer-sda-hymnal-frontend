import { putOfflineRecord } from "./offlineDb.js";

const KEY = "nuer-hymnal-user-preferences";
export const MAX_RECENTLY_OPENED_HYMNS = 50;
const defaults = {
  favorites: [],
  favoriteIds: [],
  favoriteIdsInitialized: false,
  unresolvedFavoriteNumbers: [],
  bookmarks: [],
  bookmarkIds: [],
  bookmarkIdsInitialized: false,
  unresolvedBookmarkNumbers: [],
  playlists: [],
  recentlyOpened: [],
  downloadedAudio: [],
  readNotificationIds: [],
  notificationBaselineInitialized: false,
  settings: {
    theme: "dark",
    fontSize: 18,
    autoScrollEnabled: false,
    autoScrollSpeed: 60,
    keepScreenAwake: false,
    useNuerKeyboard: true,
  },
};

function read() {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) || "null");
    return stored
      ? {
          ...defaults,
          ...stored,
          settings: { ...defaults.settings, ...stored.settings },
        }
      : defaults;
  } catch {
    return defaults;
  }
}

function mirrorToIndexedDb(value) {
  putOfflineRecord("preferences", { key: KEY, value }).catch((error) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("offlinestorageerror", { detail: error.message }));
    }
  });
}

export function getPreferences() {
  const preferences = read();
  mirrorToIndexedDb(preferences);
  return preferences;
}

export function updatePreferences(updater) {
  const current = read();
  const next = typeof updater === "function" ? updater(current) : { ...current, ...updater };
  localStorage.setItem(KEY, JSON.stringify(next));
  mirrorToIndexedDb(next);
  window.dispatchEvent(new CustomEvent("preferenceschange", { detail: next }));
  return next;
}

export function toggleFavorite(number, hymnId) {
  return updatePreferences((prefs) => {
    const removing = prefs.favorites.includes(number);
    const id = hymnId ? String(hymnId) : "";
    return {
      ...prefs,
      favorites: removing
        ? prefs.favorites.filter((item) => item !== number)
        : [...prefs.favorites, number],
      favoriteIds: id
        ? removing
          ? prefs.favoriteIds.filter((item) => item !== id)
          : [...new Set([...prefs.favoriteIds, id])]
        : prefs.favoriteIds,
      favoriteIdsInitialized: Boolean(id) || prefs.favoriteIdsInitialized,
      unresolvedFavoriteNumbers: (prefs.favoriteIdsInitialized ? prefs.unresolvedFavoriteNumbers : prefs.favorites)
        .filter((item) => item !== number),
    };
  });
}

export function toggleBookmark(number, hymnId) {
  return updatePreferences((prefs) => {
    const removing = prefs.bookmarks.includes(number);
    const id = hymnId ? String(hymnId) : "";
    return {
      ...prefs,
      bookmarks: removing
        ? prefs.bookmarks.filter((item) => item !== number)
        : [...prefs.bookmarks, number],
      bookmarkIds: id
        ? removing
          ? prefs.bookmarkIds.filter((item) => item !== id)
          : [...new Set([...prefs.bookmarkIds, id])]
        : prefs.bookmarkIds,
      bookmarkIdsInitialized: Boolean(id) || prefs.bookmarkIdsInitialized,
      unresolvedBookmarkNumbers: (prefs.bookmarkIdsInitialized ? prefs.unresolvedBookmarkNumbers : prefs.bookmarks)
        .filter((item) => item !== number),
    };
  });
}

export function reconcileHymnReferences(hymns) {
  const byId = new Map(hymns.map((hymn) => [String(hymn._id), hymn]));
  const byNumber = new Map(hymns.map((hymn) => [hymn.songNumber, hymn]));
  return updatePreferences((prefs) => {
    const resolveReferences = (ids, numbers, initialized, unresolvedNumbers = []) => {
      const currentIds = initialized
        ? ids
        : [...new Set([
            ...ids,
            ...numbers.flatMap((number) => {
              const hymn = byNumber.get(number);
              return hymn ? [String(hymn._id)] : [];
            }),
          ])];
      const unresolved = initialized
        ? unresolvedNumbers
        : numbers.filter((number) => !byNumber.has(number));
      return {
        ids: currentIds,
        numbers: [...new Set([
          ...currentIds.flatMap((id) => {
            const hymn = byId.get(String(id));
            return hymn ? [hymn.songNumber] : [];
          }),
          ...unresolved,
        ])],
        unresolved,
      };
    };
    const favorites = resolveReferences(
      prefs.favoriteIds || [],
      prefs.favorites,
      prefs.favoriteIdsInitialized,
      prefs.unresolvedFavoriteNumbers || [],
    );
    const bookmarks = resolveReferences(
      prefs.bookmarkIds || [],
      prefs.bookmarks,
      prefs.bookmarkIdsInitialized,
      prefs.unresolvedBookmarkNumbers || [],
    );
    return {
      ...prefs,
      favoriteIds: favorites.ids,
      favoriteIdsInitialized: true,
      unresolvedFavoriteNumbers: favorites.unresolved,
      favorites: favorites.numbers,
      bookmarkIds: bookmarks.ids,
      bookmarkIdsInitialized: true,
      unresolvedBookmarkNumbers: bookmarks.unresolved,
      bookmarks: bookmarks.numbers,
      playlists: prefs.playlists.map((playlist) => {
        const hymnIdsInitialized = Boolean(playlist.hymnIdsInitialized);
        const references = resolveReferences(
          playlist.hymnIds || [],
          playlist.hymnNumbers || [],
          hymnIdsInitialized,
          playlist.unresolvedHymnNumbers || [],
        );
        return {
          ...playlist,
          hymnIds: references.ids,
          hymnIdsInitialized: true,
          unresolvedHymnNumbers: references.unresolved,
          hymnNumbers: references.numbers,
        };
      }),
    };
  });
}

export function recordOpened(number) {
  return updatePreferences((prefs) => ({
    ...prefs,
    recentlyOpened: [{ songNumber: number, openedAt: new Date().toISOString() }, ...prefs.recentlyOpened.filter((item) => item.songNumber !== number)].slice(0, MAX_RECENTLY_OPENED_HYMNS),
  }));
}

export function createPlaylist(name) {
  return updatePreferences((prefs) => ({
    ...prefs,
    playlists: [...prefs.playlists, { id: crypto.randomUUID(), name, hymnNumbers: [], hymnIds: [], hymnIdsInitialized: true, createdAt: new Date().toISOString() }],
  }));
}

export function updatePlaylist(id, updater) {
  return updatePreferences((prefs) => ({
    ...prefs,
    playlists: prefs.playlists.map((playlist) => playlist.id === id ? updater(playlist) : playlist),
  }));
}

export function deletePlaylist(id) {
  return updatePreferences((prefs) => ({ ...prefs, playlists: prefs.playlists.filter((playlist) => playlist.id !== id) }));
}
