import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

// https://vite.dev/config/
// WebXR requires HTTPS in production. For local AR testing on a phone you can
// run `vite --host` behind an HTTPS tunnel (ngrok / cloudflared) — см. README.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    // Единственный экземпляр three на всё дерево (fiber/drei/xr).
    // Dedupe three so R3F's reconciler doesn't see two Three.js copies.
    dedupe: ['three', '@react-three/fiber'],
  },
  server: {
    host: true,
    port: 5173,
  },
})
