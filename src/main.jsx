import React from "react";
import ReactDOM from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import "./styles.css";

const redirect = new URLSearchParams(window.location.search).get("redirect");
if (redirect?.startsWith("/") && !redirect.startsWith("//")) {
  window.history.replaceState(null, "", `${import.meta.env.BASE_URL}${redirect.slice(1)}`);
}

registerSW({ immediate: true });

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode><App /></React.StrictMode>,
);
