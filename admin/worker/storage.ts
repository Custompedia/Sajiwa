import { Hono } from 'hono'
import type { AppEnv, Env } from './env'
import type { RecordState } from '../../shared/content'

/*
 * The overview's numbers: how full each database and bucket is, how many events, roles and projects stand where (and how many
 * live ones have changes not yet published), and whether the page settings are saved, live and changed.
 */

export const storageApi = new Hono<AppEnv>()

const D1_LIMIT = 10 * 1024 ** 3 // per database on Workers Paid
/** R2's free allowance (10 GB a month), where the photos live; beyond it Cloudflare bills per GB, nothing stops. */
const QUOTA = 10 * 1024 ** 3

/** A database's size in bytes (D1 reports it with every query). */
async function dbSize(db: D1Database) {
  const r = await db.prepare('SELECT 1').run()
  return (r.meta as { size_after?: number }).size_after ?? 0
}

async function counts(env: Env, table: 'events' | 'roles' | 'projects') {
  const { results } = await env.CONTENT_DB.prepare(`SELECT state, COUNT(*) AS n, COALESCE(SUM(dirty), 0) AS d FROM ${table} GROUP BY state`).all<{ state: RecordState; n: number; d: number }>()
  const out: Record<RecordState | 'changed', number> = { draft: 0, published: 0, taken_down: 0, trashed: 0, changed: 0 }
  for (const r of results) {
    out[r.state] = r.n
    if (r.state === 'published') out.changed = r.d
  }
  return out
}

/** The page settings: saved at all, live, and with changes not yet published. */
async function pageStates(env: Env) {
  const { results } = await env.CONTENT_DB.prepare('SELECT key, dirty, published IS NOT NULL AS live FROM pages').all<{ key: string; dirty: number; live: number }>()
  return (['careers', 'events', 'projects'] as const).map((key) => {
    const r = results.find((x) => x.key === key)
    return { key, saved: !!r, live: !!r?.live, dirty: !!r?.dirty }
  })
}

storageApi.get('/', async (c) => {
  const [auth, content, media, files, events, roles, projects, pages] = await Promise.all([
    dbSize(c.env.AUTH_DB),
    dbSize(c.env.CONTENT_DB),
    dbSize(c.env.MEDIA_DB),
    c.env.MEDIA_DB.prepare('SELECT COUNT(*) AS n, COUNT(original_key) AS o, COALESCE(SUM(bytes), 0) AS bytes, COALESCE(SUM(original_bytes), 0) AS originals FROM media').first<{ n: number; o: number; bytes: number; originals: number }>(),
    counts(c.env, 'events'),
    counts(c.env, 'roles'),
    counts(c.env, 'projects'),
    pageStates(c.env),
  ])
  return c.json({
    databases: [
      { name: 'sajiwa-content', bytes: content, limit: D1_LIMIT },
      { name: 'sajiwa-media', bytes: media, limit: D1_LIMIT },
      { name: 'sajiwa-auth', bytes: auth, limit: D1_LIMIT },
    ],
    buckets: [
      { name: 'sajiwa-media', bytes: files?.bytes ?? 0, objects: files?.n ?? 0 },
      { name: 'sajiwa-originals', bytes: files?.originals ?? 0, objects: files?.o ?? 0 },
    ],
    events,
    roles,
    projects,
    pages,
    quota: QUOTA,
  })
})
