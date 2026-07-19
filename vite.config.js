import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      workbox: {
        // Precache everything the app ships, fonts included, so the whole
        // app opens with no network after the first visit.
        globPatterns: ['**/*.{js,css,html,woff2,woff,png,svg}'],
        navigateFallback: 'index.html',
      },
      manifest: {
        name: 'Inkwell — learn while you type',
        short_name: 'Inkwell',
        description:
          'Offline typing trainer for exam preparation: type your course notes until they stick.',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        theme_color: '#f5f5f1',
        background_color: '#f5f5f1',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
