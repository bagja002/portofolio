import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Vercel serves from the root, GitHub Pages from /portofolio/.
  base: process.env.VERCEL ? '/' : '/portofolio/',
  // Pre-bundling breaks the decoder files DRACOLoader finds next to itself.
  optimizeDeps: { exclude: ['three'] },
})
