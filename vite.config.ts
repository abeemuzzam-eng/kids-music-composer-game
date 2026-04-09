import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  build: {
    sourcemap: false,
    minify: "terser",
    terserOptions: {
      compress: {
        drop_console: false, // set true di production untuk hapus console.log
        drop_debugger: true,
      },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    viteSingleFile(),
    VitePWA({
      registerType: "prompt",
      injectRegister: "auto",
      manifestFilename: "manifest.webmanifest",
      includeAssets: [
        "favicon.ico",
        "favicon.svg",
        "favicon-96x96.png",
        "apple-touch-icon.png",
        "logo_kasirolite.png",
      ],

      /* ── Workbox ── */
      workbox: {
        // Cache semua asset statis saat install
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],

        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: false, // ❗ penting → update tidak otomatis

        // Batas ukuran file yang di-cache (5MB)
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,

        // SPA fallback
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [
          /^\/api\//, // Jangan cache API calls
          /^\/manifest/, // Jangan cache manifest
        ],

        // Runtime caching strategies
        runtimeCaching: [
          // Pages — Network First (selalu coba ambil terbaru)
          {
            urlPattern: ({ request }) => request.mode === "navigate",
            handler: "NetworkFirst",
            options: {
              cacheName: "pages",
              networkTimeoutSeconds: 3,
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 24 * 60 * 60, // 1 hari
              },
            },
          },

          // Images — Cache First (jarang berubah)
          {
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/,
            handler: "CacheFirst",
            options: {
              cacheName: "images-cache",
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 30 * 24 * 60 * 60, // 30 hari
              },
            },
          },

          // Fonts — Cache First (hampir tidak pernah berubah)
          {
            urlPattern: /\.(?:woff|woff2|ttf|otf|eot)$/,
            handler: "CacheFirst",
            options: {
              cacheName: "fonts-cache",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 365 * 24 * 60 * 60, // 1 tahun
              },
            },
          },

          // Google Fonts (jika dipakai)
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "google-fonts-stylesheets",
              expiration: {
                maxEntries: 5,
                maxAgeSeconds: 365 * 24 * 60 * 60,
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-webfonts",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 365 * 24 * 60 * 60,
              },
            },
          },

          // JS/CSS chunks — StaleWhileRevalidate
          {
            urlPattern: /\.(?:js|css)$/,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "static-resources",
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 7 * 24 * 60 * 60, // 7 hari
              },
            },
          },

          {
            urlPattern: ({ request }) => request.destination === "audio",
            handler: "CacheFirst",
            options: {
              cacheName: "audio-cache",
            },
          },
        ],
      },

      /* ── Dev Options ── */
      devOptions: {
        enabled: false,
      },

      /* ── Manifest ── */
      manifest: {
        name: "Kids Music Composer",
        short_name: "KMComposer",
        description:
          "Game Music Composer untuk anak yang bisa di install secara offline berbasis WEB",
        start_url: "/",
        scope: "/",
        theme_color: "#0f172a",
        background_color: "#0f172a",
        display: "standalone",
        orientation: "portrait",
        categories: ["business", "finance", "productivity"],

        icons: [
          // Standard icons
          {
            src: "/web-app-manifest-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/web-app-manifest-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          // Maskable icons (dipisah — best practice)
          {
            src: "/web-app-manifest-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "maskable",
          },
          {
            src: "/web-app-manifest-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
