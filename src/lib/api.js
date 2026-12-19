const API_BASE = import.meta.env?.VITE_API_URL || "/api";
const ADMIN_SESSION_TOKEN_KEY = "nuer-sda-hymnal.admin-session-token";
let adminSessionToken = "";

function getAdminSessionToken() {
  if (adminSessionToken) return adminSessionToken;
  try {
    adminSessionToken = localStorage.getItem(ADMIN_SESSION_TOKEN_KEY) || "";
  } catch {
    // Keep using the in-memory session when storage is unavailable.
  }
  return adminSessionToken;
}

export function rememberAdminSessionToken(token) {
  adminSessionToken = token || "";
  try {
    if (adminSessionToken) localStorage.setItem(ADMIN_SESSION_TOKEN_KEY, adminSessionToken);
  } catch {
    // The in-memory session remains available for this app session.
  }
}

export function forgetAdminSessionToken() {
  adminSessionToken = "";
  try {
    localStorage.removeItem(ADMIN_SESSION_TOKEN_KEY);
  } catch {
    // Nothing else is needed when storage is unavailable.
  }
}

export function isNetworkError(error) {
  return error instanceof TypeError
    || ["AbortError", "TimeoutError"].includes(error?.name)
    || /failed to fetch|networkerror|load failed|timed out/i.test(error?.message || "");
}

export function isApiUnavailable(error) {
  return isNetworkError(error) || [502, 503, 504].includes(error?.status);
}

export async function api(path, options = {}) {
  const token = getAdminSessionToken();
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    ...options,
    cache: "no-store",
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(token && path.startsWith("/admin") ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (response.status === 204) return null;
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return payload;
}

export const jsonBody = (value) => JSON.stringify(value);

export async function signAndUpload(file, folder) {
  const signature = await api("/admin/media/signature", {
    method: "POST",
    body: jsonBody({ folder }),
  });
  const form = new FormData();
  form.append("file", file);
  form.append("api_key", signature.apiKey);
  form.append("timestamp", String(signature.timestamp));
  form.append("folder", signature.folder);
  form.append("signature", signature.signature);
  const resourceType = folder === "audio" ? "video" : "image";
  const response = await fetch(`https://api.cloudinary.com/v1_1/${signature.cloudName}/${resourceType}/upload`, {
    method: "POST",
    body: form,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || "Media upload failed.");
  return result.secure_url;
}
