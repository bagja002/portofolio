import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/portofolio/',
  // Pre-bundling breaks the decoder files DRACOLoader finds next to itself.
  optimizeDeps: { exclude: ['three'] },
})
