import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cloudflare } from '@cloudflare/vite-plugin'

/** Fixed, so the website's preview links and the README agree; fails loudly when taken. */
export const ADMIN_DEV_PORT = 5174

// `npm run dev` runs the dashboard and its Worker together. Local D1 and R2 live in the repo root's
// .wrangler/state, shared with the website's `npm run dev` (and with `npm run db:migrate:local`, --persist-to).
export default defineConfig({
  plugins: [react(), tailwindcss(), cloudflare({ persistState: { path: '../.wrangler/state' } })],
  server: { port: ADMIN_DEV_PORT, strictPort: true },
})
