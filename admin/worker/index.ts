import { Hono } from 'hono'
import type { AppEnv } from './env'
import { auth, pruneAuth, requireUser, sameOrigin } from './auth'
import { users } from './users'
import { cleanupMedia, mediaApi } from './media'
import { storageApi } from './storage'
import { catalogueOrderRoutes, contentRoutes, orderRoutes } from './content'
import { pagesApi } from './pages'
import { publicApi } from './preview'
import { serveMedia } from '../../shared/media'

/*
 * sajiwa-admin: the CMS API under /api and the uploaded images under /media; everything else is the dashboard
 * (static assets, single-page app). Every /api route but sign-in and /api/public (preview links) needs a session.
 */

const api = new Hono<AppEnv>().basePath('/api')
api.use('*', sameOrigin)
api.use('*', async (c, next) => {
  await next()
  c.header('cache-control', 'no-store')
})
api.route('/auth', auth)
api.route('/public', publicApi)
for (const path of ['/media/*', '/storage/*', '/users/*', '/events/*', '/roles/*', '/projects/*', '/brands/*', '/materials/*', '/pages/*']) api.use(path, requireUser)
api.route('/media', mediaApi)
api.route('/storage', storageApi)
api.route('/users', users)
api.route('/events', contentRoutes('event'))
api.route('/roles', contentRoutes('role'))
api.route('/projects/order', orderRoutes)
api.route('/projects', contentRoutes('project'))
api.route('/brands/order', catalogueOrderRoutes('brand'))
api.route('/brands', contentRoutes('brand'))
api.route('/materials/order', catalogueOrderRoutes('material'))
api.route('/materials', contentRoutes('material'))
api.route('/pages', pagesApi)
api.notFound((c) => c.json({ error: 'not_found', message: 'Tidak ditemukan.' }, 404))
api.onError((err, c) => {
  console.error(err)
  return c.json({ error: 'server', message: 'Terjadi kesalahan di server. Coba lagi.' }, 500)
})

export default {
  async fetch(req, env, ctx) {
    const { pathname } = new URL(req.url)
    if (pathname.startsWith('/media/') && (req.method === 'GET' || req.method === 'HEAD')) return serveMedia(env.MEDIA, req, ctx)
    if (pathname.startsWith('/api/')) return api.fetch(req, env, ctx)
    return env.ASSETS.fetch(req)
  },
  // Monday 03:00 UTC (wrangler.jsonc): uploads nothing has used for a week leave R2, and expired sessions and old failed sign-ins are swept
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(Promise.all([cleanupMedia(env).then((n) => console.log(`media cleanup: ${n} removed`)), pruneAuth(env)]))
  },
} satisfies ExportedHandler<AppEnv['Bindings']>
