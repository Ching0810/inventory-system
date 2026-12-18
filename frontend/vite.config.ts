import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // The page calls /api on its own origin; the dev server forwards it to
    // the backend, so the browser sees one origin and the backend needs no CORS.
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})
