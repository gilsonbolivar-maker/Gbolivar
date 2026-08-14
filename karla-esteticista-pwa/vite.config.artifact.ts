import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Build separado, só para gerar uma prévia de demonstração: tudo (JS, CSS)
// embutido num único index.html, sem service worker (não faz sentido numa
// prévia hospedada dentro de um iframe). O build "de verdade" para publicar
// continua sendo o do vite.config.ts normal.
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
  build: {
    outDir: 'dist-artifact',
    cssCodeSplit: false,
    assetsInlineLimit: 100_000_000
  }
})
