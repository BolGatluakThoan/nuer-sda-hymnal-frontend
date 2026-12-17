import { Capacitor } from "@capacitor/core";

const BASE_URL = import.meta.env?.BASE_URL || "/";
const BUNDLED_PUBLIC_DATA_FILES = {
  "/config": "config.json",
  "/banners": "banners.json",
  "/announcements": "announcements.json",
  "/keyboard-config": "keyboard-config.json",
};

export async function readBundledPublicData(path, key, {
  platform = Capacitor.getPlatform(),
  fetchAsset = fetch,
  baseUrl = BASE_URL,
} = {}) {
  const filename = BUNDLED_PUBLIC_DATA_FILES[path];
  if (platform !== "android" || !filename) return null;

  const base = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  const response = await fetchAsset(`${base}offline/${filename}`);
  if (!response.ok) return null;
  const payload = await response.json();
  return payload?.[key] ?? null;
}