import { defineConfig, loadEnv } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        // Registered from main.tsx (virtual:pwa-register) so a new release
        // takes over as soon as it's found, instead of on the visit after.
        injectRegister: false,
        includeAssets: ['favicon.png', 'apple-touch-icon.png'],
        manifest: {
          id: '/',
          name: 'Ballylife',
          short_name: 'Ballylife',
          description: "A growing multi-vendor online marketplace serving South Africa and expanding across Africa.",
          categories: ['shopping'],
          theme_color: '#1E7B4D',      // status bar: same green as the site header
          background_color: '#FFFFFF', // splash: the icon's own white background, so the icon has no visible box around it
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          icons: [
            { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
            { src: '/maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          // A new release must take over as soon as it is installed. vite-plugin-pwa
          // only switches these on by itself when IT registers the worker
          // (injectRegister auto); this project registers it by hand in main.tsx
          // (injectRegister: false), so without these two lines every new release
          // sat "waiting" behind the old one and visitors kept seeing the previous
          // site -- including the previous logo -- until every tab and installed-app
          // window was closed. Reproduced in a browser before this change.
          skipWaiting: true,
          clientsClaim: true,
          // Never cache API calls -- prices, stock, and order state must
          // always come from the network, not a stale service-worker cache.
          navigateFallbackDenylist: [/^\/api\//],
          runtimeCaching: [
            {
              // Hashed image files (logo, ads). A tab still running the previous
              // release asks for the OLD filenames after a deploy replaced them;
              // keeping what it already loaded avoids broken images in that gap.
              // Hashed names never change content, so CacheFirst is safe here
              // (un-hashed files like favicon.png are deliberately not matched).
              urlPattern: /\/assets\/.*\.(png|webp|jpe?g|svg)$/i,
              handler: 'CacheFirst',
              options: { cacheName: 'hashed-images', expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 30 }, cacheableResponse: { statuses: [200] } },
            },
            {
              urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
              },
            },
          ],
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    assetsInclude: ['**/*.svg'],
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      chunkSizeWarningLimit: 1000,
      assetsInlineLimit: 4096,
      minify: 'esbuild',
      sourcemap: false,
      cssCodeSplit: true,
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: env.VITE_API_URL ?? 'http://localhost:3001',
          changeOrigin: true,
        },
      },
    },
    preview: {
      port: 4173,
      headers: {
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'lucide-react', 'recharts', 'sonner'],
    },
  }
})
