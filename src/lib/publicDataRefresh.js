const PUBLIC_DATA_REFRESH_EVENT = "publicdatarefresh";

export function requestPublicDataRefresh() {
  window.dispatchEvent(new Event(PUBLIC_DATA_REFRESH_EVENT));
}

export function onPublicDataRefresh(listener) {
  window.addEventListener(PUBLIC_DATA_REFRESH_EVENT, listener);
  return () => window.removeEventListener(PUBLIC_DATA_REFRESH_EVENT, listener);
}
