import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Dev-only: mounts the Vercel serverless functions in /api on the Vite dev server,
 * so `npm run dev` runs the whole store (no Vercel CLI needed).
 * In production Vercel serves /api itself and this plugin does nothing.
 */
function vercelApiDev() {
  return {
    name: 'vercel-api-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api', async (req, res, next) => {
        const name = (req.url || '/').split('?')[0].replace(/^\/+/, '').replace(/\/+$/, '')
        if (!/^[a-z-]+$/.test(name)) return next()

        let mod
        try {
          mod = await server.ssrLoadModule(`/api/${name}.js`)
        } catch {
          return next()
        }

        // Shim the bits of Vercel's Node runtime the handlers use.
        let raw = ''
        for await (const chunk of req) raw += chunk
        try {
          req.body = raw ? JSON.parse(raw) : {}
        } catch {
          req.body = raw
        }
        res.status = (code) => {
          res.statusCode = code
          return res
        }
        res.json = (data) => {
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(data))
          return res
        }

        try {
          await mod.default(req, res)
        } catch (err) {
          server.config.logger.error(err?.stack || String(err))
          if (!res.headersSent) res.status(500).json({ error: 'Server error' })
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  // Make .env / .env.local values (e.g. STRIPE_SECRET_KEY) visible to the dev API handlers.
  const env = loadEnv(mode, process.cwd(), '')
  for (const [k, v] of Object.entries(env)) if (process.env[k] === undefined) process.env[k] = v

  return {
    plugins: [react(), vercelApiDev()],
    server: { port: 5180, strictPort: true },
  }
})
