import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

const base = process.env.GITHUB_PAGES === "true" ? "/nuer-sda-hymnal-frontend/" : "/";

export default defineConfig({
  base,
  build: {
    target: "es2015",
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "pwa-192x192.png", "pwa-512x512.png"],
      manifest: {
        id: base,
        name: "Nuer SDA Hymnal",
        short_name: "Nuer Hymnal",
        description: "Nuer SDA Hymnal — worship in your language.",
        theme_color: "#1a237e",
        background_color: "#0d153e",
        display: "standalone",
        icons: [
          { src: `${base}pwa-192x192.png`, sizes: "192x192", type: "image/png" },
          { src: `${base}pwa-512x512.png`, sizes: "512x512", type: "image/png" },
        ],
        start_url: base,
        scope: base,
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff,woff2,ttf}"],
        navigateFallback: `${base}index.html`,
        navigateFallbackDenylist: [/^\/api\//],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: ({ request, url }) => request.destination === "audio"
              || (url.hostname === "res.cloudinary.com" && url.pathname.includes("/video/upload/")),
            handler: "CacheFirst",
            options: {
              cacheName: "nuer-hymnal-media",
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: ({ request }) => request.destination === "image",
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "nuer-hymnal-images",
              expiration: { maxEntries: 50, maxAgeSeconds: 30 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  server: {
    port: 5173,
    proxy: { "/api": "http://localhost:4000" },
  },
  preview: {
    port: 4173,
    proxy: { "/api": "http://localhost:4000" },
  },
});
