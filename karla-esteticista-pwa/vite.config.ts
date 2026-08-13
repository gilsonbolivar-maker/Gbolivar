import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/icon-192.png', 'icons/icon-512.png'],
      manifest: {
        name: 'Karla Neves Estética',
        short_name: 'Karla Neves',
        description: 'Gestão de clientes, agenda, serviços e financeiro para estética.',
        theme_color: '#be185d',
        background_color: '#fdf2f8',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        // Foto em base64 pode deixar o IndexedDB grande, mas isso não passa
        // pelo service worker cache (só os assets do app passam).
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024
      }
    })
  ]
})
