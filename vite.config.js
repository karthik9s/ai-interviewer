import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Vite Configuration
 *
 * Proxy strategy (solves CORS):
 *   Browser sends:  http://localhost:5173/api/webhook-test/...
 *   Vite rewrites:  /api  →  (removed)
 *   Vite forwards:  http://localhost:5678/webhook-test/...
 *
 * This means the browser never directly contacts localhost:5678,
 * so no cross-origin request is made and CORS is never triggered.
 *
 * Switch between test and production webhooks via .env:
 *   VITE_API_BASE_URL=/api/webhook-test   ← n8n manual test trigger
 *   VITE_API_BASE_URL=/api/webhook        ← n8n active production workflow
 */
export default defineConfig({
  plugins: [react()],

  server: {
    port: 5173,
    proxy: {
      // All requests starting with /api are forwarded to n8n
      '/api': {
        target: 'http://localhost:5678',
        changeOrigin: true,   // sets Host header to target — required by n8n
        secure: false,        // allow self-signed certs if n8n uses HTTPS locally

        // Strip the /api prefix before forwarding
        // /api/webhook-test/interview → /webhook-test/interview
        rewrite: (path) => path.replace(/^\/api/, ''),

        // Log every proxied request in the Vite terminal for easy debugging
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            console.log(`[Vite Proxy] ${req.method} ${req.url}  →  http://localhost:5678${proxyReq.path}`)
          })
          proxy.on('error', (err, req) => {
            console.error(`[Vite Proxy ERROR] ${req.url} — ${err.message}`)
            console.error('  Is n8n running on http://localhost:5678 ?')
          })
        },
      },
    },
  },
})
