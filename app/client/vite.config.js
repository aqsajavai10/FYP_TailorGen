import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: process.env.NODE_ENV === 'production' ? '/customizer/' : '/',
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': 'http://localhost:5001'
    }
  },
  build: {
    outDir: '../../public/customizer',
    emptyOutDir: true,
    sourcemap: true,
  }
})