import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Relative base plus hash routing lets the build run from any static host or sub-path.
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  worker: { format: 'es' },
  // OpenCV.js embeds its WebAssembly binary, so its chunk is necessarily large.
  build: { chunkSizeWarningLimit: 12000 },
  test: {
    alias: { '@techstark/opencv-js': fileURLToPath(new URL('./tests/opencv-node.ts', import.meta.url)) },
    environment: 'node',
    testTimeout: 15000,
    hookTimeout: 20000,
  },
})
