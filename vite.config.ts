import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import crossOriginIsolation from 'vite-plugin-cross-origin-isolation'
import { resolve } from 'path'
import { cpSync, existsSync, mkdirSync } from 'fs'
import type { Plugin } from 'vite'

function copyWasm(): Plugin {
  return {
    name: 'copy-mediapipe-wasm',
    buildStart() {
      const src = resolve(__dirname, 'node_modules/@mediapipe/tasks-vision/wasm')
      const dest = resolve(__dirname, 'public/wasm')
      if (existsSync(src)) {
        mkdirSync(dest, { recursive: true })
        cpSync(src, dest, { recursive: true })
        console.log('[copy-wasm] Copied @mediapipe/tasks-vision/wasm → public/wasm')
      } else {
        console.warn('[copy-wasm] Source not found:', src)
      }
    },
  }
}

export default defineConfig({
  plugins: [
    copyWasm(),
    react(),
    crossOriginIsolation(),
  ],
  base: process.env.GITHUB_ACTIONS ? '/realtime-object-detection/' : '/',
})
