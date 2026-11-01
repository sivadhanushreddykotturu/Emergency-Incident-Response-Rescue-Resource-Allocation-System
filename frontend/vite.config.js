import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const gatewayProxy = {
  '/auth': { target: 'http://localhost:8000', changeOrigin: true },
  '/incidents': { target: 'http://localhost:8000', changeOrigin: true },
  '/resources': { target: 'http://localhost:8000', changeOrigin: true },
  '/dispatch': { target: 'http://localhost:8000', changeOrigin: true }
}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: gatewayProxy
  },
  preview: {
    port: 5173,
    proxy: gatewayProxy
  }
})
