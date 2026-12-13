import { useSyncExternalStore } from "react";
import { getPreferences } from "../lib/preferences";

let preferencesSnapshot;
const subscribers = new Set();

function getSnapshot() {
  if (preferencesSnapshot === undefined) preferencesSnapshot = getPreferences();
  return preferencesSnapshot;
}

function handlePreferencesChange(event) {
  preferencesSnapshot = event.detail || getPreferences();
  subscribers.forEach((subscriber) => subscriber());
}

function subscribe(subscriber) {
  subscribers.add(subscriber);
  if (subscribers.size === 1 && typeof window !== "undefined") {
    window.addEventListener("preferenceschange", handlePreferencesChange);
  }
  return () => {
    subscribers.delete(subscriber);
    if (!subscribers.size && typeof window !== "undefined") {
      window.removeEventListener("preferenceschange", handlePreferencesChange);
    }
  };
}

export function usePreferences() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
