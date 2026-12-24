import { Hono, type Context } from 'hono'
import type { AppEnv, Env } from './env'
import { newToken } from './crypto'
import { readPreview, type PreviewRecord } from '../../shared/preview'
import type { Lang } from '../../shared/content'

/*
 * Preview: the dashboard stores the draft under a random token for an hour and opens the website page with
 * ?preview=<token>; the website (plan 3) asks GET /api/public/preview/:token for it, shows "Pratinjau draft" and
 * keeps it out of search engines.
 */

const HOUR = 3600e3

/** Where the website shows a draft. A role opens on the careers page, at its own anchor. */
export function previewPath(kind: PreviewRecord['kind'], ref: string, token: string, lang: Lang) {
  if (kind === 'event') return `/${lang}/events/${ref}?preview=${token}`
  if (kind === 'project') return `/${lang}/projects/${ref}?preview=${token}`
  if (kind === 'material') return `/${lang}/materials/${ref}?preview=${token}`
  if (kind === 'brand') return `/${lang}/brands/${ref}?preview=${token}`
  if (kind === 'role') return `/${lang}/careers?preview=${token}#posisi-${ref}`
  // the contact details and the footer are on every page: the home page shows them with the address and the map
  if (ref === 'home' || ref === 'site') return `/${lang}?preview=${token}`
  return `/${lang}/${ref}?preview=${token}`
}

/** Store a draft (JSON) for an hour; expired ones are cleared on the way. */
export async function createPreview(env: Env, kind: PreviewRecord['kind'], ref: string, content: string, lang: Lang) {
  const token = newToken()
  const at = Date.now()
  const expires_at = new Date(at + HOUR).toISOString()
  await env.CONTENT_DB.batch([
    env.CONTENT_DB.prepare('DELETE FROM previews WHERE expires_at < ?').bind(new Date(at).toISOString()),
    env.CONTENT_DB.prepare('INSERT INTO previews (token, kind, ref, content, expires_at) VALUES (?, ?, ?, ?, ?)').bind(token, kind, ref, content, expires_at),
  ])
  return { token, path: previewPath(kind, ref, token, lang), expires_at }
}

/** The language the preview opens in: body { lang: 'en' | 'id' }, Indonesian when missing. */
export async function langOf(c: Context<AppEnv>): Promise<Lang> {
  const body = (await c.req.json().catch(() => null)) as { lang?: unknown } | null
  return body?.lang === 'en' ? 'en' : 'id'
}

/** Routes without a session (mounted before requireUser). */
export const publicApi = new Hono<AppEnv>()

publicApi.get('/preview/:token', async (c) => {
  c.header('x-robots-tag', 'noindex, nofollow')
  const p = await readPreview(c.env.CONTENT_DB, c.req.param('token'))
  if (!p) return c.json({ error: 'expired', message: 'Link pratinjau sudah kedaluwarsa. Buka Preview lagi dari dashboard.' }, 404)
  return c.json(p)
})
