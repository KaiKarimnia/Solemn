import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The frontend lives in /client. During `npm run dev`, any request that starts
// with /api is forwarded to the Express server on port 3001.
export default defineConfig({
  root: 'client',
  plugins: [react(), tailwindcss()],
  server: { proxy: { '/api': 'http://localhost:3001' } },
  build: { outDir: '../dist', emptyOutDir: true },
})
