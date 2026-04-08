// frontend/vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './', // <- obligatorio para Netlify
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:4000', // tu backend local
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:4000', 
        changeOrigin: true,
      },
    },
  },
})