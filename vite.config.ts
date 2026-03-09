import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // In local dev, forward /api/* to the Vercel dev server (vercel dev)
    // Run `vercel dev` instead of `npm run dev` to use the full stack locally,
    // or keep `npm run dev` and rely on fallback responses in the service layer.
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})
