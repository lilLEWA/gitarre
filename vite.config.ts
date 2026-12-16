import react from '@vitejs/plugin-react'
import { alphaTab } from '@coderline/alphatab-vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

// Basis-Pfad: Auf GitHub Pages liegt die App unter https://<name>.github.io/gitarre/
// Lokal (npm run dev) läuft sie unter "/". Über die Umgebungsvariable BASE_PATH
// kann der Pfad beim Bauen angepasst werden, falls das Repository anders heißt.
const base = process.env.BASE_PATH ?? '/'

export default defineConfig({
  base,
  plugins: [
    react(),
    // Kopiert Schriftart (Bravura) und Soundfont von alphaTab nach public/
    // und richtet Web Worker und Audio-Worklet für die Wiedergabe ein.
    alphaTab(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'font/*', 'soundfont/sonivox.sf2'],
      manifest: {
        name: 'Saitenwerk – Gitarre üben',
        short_name: 'Saitenwerk',
        description: 'Persönliche Gitarren-Lernapp: Tabs, Griffbrett, Freestyle',
        lang: 'de',
        theme_color: '#17120e',
        background_color: '#17120e',
        display: 'standalone',
        orientation: 'any',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Soundfont (~1,3 MB) und alphaTab (~2 MB) müssen offline verfügbar sein.
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        globPatterns: ['**/*.{js,mjs,css,html,svg,png,woff,woff2,otf,sf2}'],
        globIgnores: ['**/font/Bravura.svg', '**/font/Bravura.eot', '**/soundfont/sonivox.sf3'],
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
