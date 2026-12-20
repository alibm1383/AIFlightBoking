import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxy = {
    '/api': { target: env.TRAVEL_API_TARGET || 'http://127.0.0.1:5041', changeOrigin: true },
    '/images': { target: env.TRAVEL_API_TARGET || 'http://127.0.0.1:5041', changeOrigin: true },
    '/auth': { target: env.ACCOUNT_API_TARGET || 'http://127.0.0.1:8000', changeOrigin: true },
    '/profile': { target: env.ACCOUNT_API_TARGET || 'http://127.0.0.1:8000', changeOrigin: true },
    '/uploads': { target: env.ACCOUNT_API_TARGET || 'http://127.0.0.1:8000', changeOrigin: true },
    '/static': { target: env.ACCOUNT_API_TARGET || 'http://127.0.0.1:8000', changeOrigin: true },
  }
  return {
    plugins: [vue(), tailwindcss()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: { host: '127.0.0.1', port: 5173, strictPort: true, proxy },
    preview: { host: '127.0.0.1', port: 5173, strictPort: true, proxy },
  }
})
