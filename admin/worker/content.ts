import { Hono, type Context } from 'hono'
import type { z } from 'zod'
import { now, type AppEnv, type Env } from './env'
import { isUniqueError } from './auth'
import { firstError } from './validate'
import { eventContent, projectContent, projectOrder, roleContent } from './schemas'
import { bumpVersion } from './version'
import { createPreview, langOf } from './preview'
import { missingMediaIssues } from './mediaRefs'
import { readPage } from './pages'
import { eventIssues, issuesMessage, projectIssues, roleIssues, type Issue } from '../../shared/checklist'
import type { CareersPage, EventContent, ProjectContent, ProjectOrder, RecordState, RoleContent } from '../../shared/content'

/*
 * Events, roles and projects share one life (spec "Alur konten"):
 *   Draft ──Publish──► Tayang ──Turunkan──► Diturunkan ──Publish──► Tayang;  any ──► Trash ──► Pulihkan / Hapus permanen
 * Saving changes only `draft`. Publish copies it to `published` and changes meta.version in one D1 batch, so a
 * failure halfway leaves both as they were. The address (slug) is fixed from the first Publish on, so a shared link
 * never breaks. Events sort by start and roles by the date they were posted;
 * projects have an order per brand (orderRoutes), which is live as soon as it is saved.
 */

export type Kind = 'event' | 'role' | 'project'
type Content = EventContent | RoleContent | ProjectContent

interface Row {
  id: number
  slug: string
  state: RecordState
  title: string
  draft: string
  published: string | null
  dirty: number
  created_by: string | null
  updated_by: string | null
  created_at: string
  updated_at: string
  published_at: string | null
  trashed_at: string | null
}

/** `order` is the column beside slug and title that the list needs, taken from the draft by `orderOf`. */
const CONFIG = {
  event: {
    table: 'events',
    noun: 'Acara',
    schema: eventContent as z.ZodType<Content>,
    order: 'starts_at',
    orderOf: (c: Content) => (c as EventContent).startsAt,
    cols: "starts_at, json_extract(draft, '$.poster.id') AS poster",
  },
  role: {
    table: 'roles',
    noun: 'Lowongan',
    schema: roleContent as z.ZodType<Content>,
    order: 'posted',
    orderOf: (c: Content) => (c as RoleContent).posted,
    cols: "posted, json_extract(draft, '$.department') AS department, json_extract(draft, '$.competencies') AS competencies",
  },
  project: {
    table: 'projects',
    noun: 'Proyek',
    schema: projectContent as z.ZodType<Content>,
    order: 'brands',
    orderOf: (c: Content) => JSON.stringify((c as ProjectContent).brands),
    cols: "brands, json_extract(draft, '$.photos[0].id') AS poster, json_extract(draft, '$.place') AS place, json_extract(draft, '$.featured') AS featured",
  },
}

/** The Indonesian title, for lists and search. */
const titleOf = (c: Content) => c.title.id.trim() || c.title.en.trim() || 'Tanpa judul'

export function contentRoutes(kind: Kind) {
  const { table, noun, schema, order, orderOf, cols } = CONFIG[kind]
  const app = new Hono<AppEnv>()

  // an id that is not a positive whole number ("abc", "-1", "1.5") is simply not there
  const load = async (env: Env, id: string) => (/^[1-9]\d{0,14}$/.test(id) ? env.CONTENT_DB.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(Number(id)).first<Row>() : null)
  const notFound = (c: Context<AppEnv>) => c.json({ error: 'not_found', message: `${noun} tidak ditemukan.` }, 404)
  const inTrash = (c: Context<AppEnv>) => c.json({ error: 'trashed', message: `${noun} ini ada di Trash. Pulihkan dulu.` }, 400)
  const changed = (c: Context<AppEnv>) => c.json({ error: 'changed', message: 'Data berubah di tempat lain. Muat ulang lalu coba lagi.' }, 409)
  const taken = (c: Context<AppEnv>, slug: string) => c.json({ error: 'taken', message: `Alamat “${slug}” sudah dipakai ${noun.toLowerCase()} lain. Ganti alamatnya.` }, 409)
  const parse = async (c: Context<AppEnv>) => schema.safeParse(((await c.req.json().catch(() => null)) as { content?: unknown } | null)?.content)
  const slugTaken = async (env: Env, slug: string, id: number | null) => !!(await env.CONTENT_DB.prepare(`SELECT 1 FROM ${table} WHERE slug = ? AND id IS NOT ?`).bind(slug, id).first())
  const issuesOf = async (env: Env, content: Content): Promise<Issue[]> => [
    ...(kind === 'event'
      ? eventIssues(content as EventContent)
      : kind === 'project'
        ? projectIssues(content as ProjectContent)
        : roleIssues(content as RoleContent, (await readPage(env, 'careers')).published as CareersPage | null)),
    ...(await missingMediaIssues(env, content)),
  ]
  /** Statements of a batch: did the guarded UPDATE (always the first) touch its row? */
  const applied = (results: { meta?: { changes?: number } }[]) => (results[0]?.meta?.changes ?? 0) > 0

  app.get('/', async (c) => {
    const { results } = await c.env.CONTENT_DB.prepare(
      `SELECT id, slug, state, title, dirty, updated_by, updated_at, published_at, published IS NOT NULL AS ever_published,
        json_extract(draft, '$.type') AS type, json_extract(draft, '$.example') AS example, ${cols}
       FROM ${table} ORDER BY ${order} DESC, id DESC`,
    ).all()
    return c.json({ items: results })
  })

  app.get('/:id', async (c) => {
    const r = await load(c.env, c.req.param('id'))
    if (!r) return notFound(c)
    return c.json({ ...r, draft: JSON.parse(r.draft), published: r.published ? JSON.parse(r.published) : null })
  })

  app.post('/', async (c) => {
    const p = await parse(c)
    if (!p.success) return c.json({ error: 'invalid', message: firstError(p.error) }, 400)
    const d = p.data
    if (await slugTaken(c.env, d.slug, null)) return taken(c, d.slug)
    const who = c.get('user').name
    const at = now()
    try {
      const r = await c.env.CONTENT_DB.prepare(
        `INSERT INTO ${table} (slug, title, ${order}, draft, dirty, created_by, updated_by, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?) RETURNING id`,
      )
        .bind(d.slug, titleOf(d), orderOf(d), JSON.stringify(d), who, who, at, at)
        .first<{ id: number }>()
      return c.json({ id: r!.id }, 201)
    } catch (e) {
      if (isUniqueError(e)) return taken(c, d.slug)
      throw e
    }
  })

  app.put('/:id', async (c) => {
    const r = await load(c.env, c.req.param('id'))
    if (!r) return notFound(c)
    if (r.state === 'trashed') return inTrash(c)
    const p = await parse(c)
    if (!p.success) return c.json({ error: 'invalid', message: firstError(p.error) }, 400)
    const d = p.data
    if (d.slug !== r.slug) {
      if (r.published) return c.json({ error: 'slug_locked', message: 'Alamat halaman tidak bisa diubah setelah pernah di-publish, supaya link yang sudah dibagikan tidak rusak.' }, 409)
      if (await slugTaken(c.env, d.slug, r.id)) return taken(c, d.slug)
    }
    const json = JSON.stringify(d)
    const dirty = r.published === json ? 0 : 1
    const at = now()
    try {
      await c.env.CONTENT_DB.prepare(`UPDATE ${table} SET slug = ?, title = ?, ${order} = ?, draft = ?, dirty = ?, updated_by = ?, updated_at = ? WHERE id = ?`)
        .bind(d.slug, titleOf(d), orderOf(d), json, dirty, c.get('user').name, at, r.id)
        .run()
    } catch (e) {
      if (isUniqueError(e)) return taken(c, d.slug)
      throw e
    }
    return c.json({ updated_at: at, dirty: !!dirty })
  })

  app.post('/:id/publish', async (c) => {
    const r = await load(c.env, c.req.param('id'))
    if (!r) return notFound(c)
    if (r.state === 'trashed') return inTrash(c)
    const checked = r.draft // exactly this draft is what goes live, even if a save lands meanwhile
    const issues = await issuesOf(c.env, JSON.parse(checked) as Content)
    if (issues.length) return c.json({ error: 'incomplete', message: issuesMessage(issues), issues }, 400)
    // "Tayang sejak": kept while it stays live, a new date when it comes back
    const publishedAt = r.state === 'published' && r.published_at ? r.published_at : now()
    const done = await c.env.CONTENT_DB.batch([
      c.env.CONTENT_DB.prepare(
        `UPDATE ${table} SET state = 'published', published = ?1, dirty = (draft != ?1), published_at = ?2 WHERE id = ?3 AND state = ?4 AND state != 'trashed'`,
      ).bind(checked, publishedAt, r.id, r.state),
      bumpVersion(c.env),
    ])
    if (!applied(done)) return changed(c)
    return c.json({ published_at: publishedAt })
  })

  app.post('/:id/takedown', async (c) => {
    const r = await load(c.env, c.req.param('id'))
    if (!r) return notFound(c)
    if (r.state !== 'published') return c.json({ error: 'not_live', message: `Hanya ${noun.toLowerCase()} yang sedang tayang yang bisa diturunkan.` }, 400)
    const done = await c.env.CONTENT_DB.batch([
      c.env.CONTENT_DB.prepare(`UPDATE ${table} SET state = 'taken_down' WHERE id = ? AND state = 'published'`).bind(r.id),
      bumpVersion(c.env),
    ])
    if (!applied(done)) return changed(c)
    return c.json({ state: 'taken_down' })
  })

  app.post('/:id/trash', async (c) => {
    const r = await load(c.env, c.req.param('id'))
    if (!r) return notFound(c)
    if (r.state === 'trashed') return c.json({ state: 'trashed' })
    const statements = [c.env.CONTENT_DB.prepare(`UPDATE ${table} SET state = 'trashed', trashed_at = ? WHERE id = ? AND state = ?`).bind(now(), r.id, r.state)]
    if (r.state === 'published') statements.push(bumpVersion(c.env)) // it leaves the website
    if (!applied(await c.env.CONTENT_DB.batch(statements))) return changed(c)
    return c.json({ state: 'trashed' })
  })

  app.post('/:id/restore', async (c) => {
    const r = await load(c.env, c.req.param('id'))
    if (!r) return notFound(c)
    if (r.state !== 'trashed') return c.json({ error: 'not_trashed', message: `${noun} ini tidak ada di Trash.` }, 400)
    const state: RecordState = r.published ? 'taken_down' : 'draft'
    await c.env.CONTENT_DB.prepare(`UPDATE ${table} SET state = ?, trashed_at = NULL WHERE id = ?`).bind(state, r.id).run()
    return c.json({ state })
  })

  app.delete('/:id', async (c) => {
    const r = await load(c.env, c.req.param('id'))
    if (!r) return notFound(c)
    if (r.state !== 'trashed') return c.json({ error: 'not_trashed', message: 'Pindahkan ke Trash dulu sebelum menghapus permanen.' }, 400)
    const done = await c.env.CONTENT_DB.prepare(`DELETE FROM ${table} WHERE id = ? AND state = 'trashed'`).bind(r.id).run()
    if (!done.meta.changes) return changed(c)
    return c.json({ ok: true })
  })

  app.post('/:id/preview', async (c) => {
    const r = await load(c.env, c.req.param('id'))
    if (!r) return notFound(c)
    if (r.state === 'trashed') return inTrash(c)
    return c.json(await createPreview(c.env, kind, r.slug, r.draft, await langOf(c)))
  })

  return app
}

/** The order of the projects in each brand's chapter (/api/projects/order, mounted before the records). */
export const orderRoutes = new Hono<AppEnv>()

orderRoutes.get('/', async (c) => {
  const { results } = await c.env.CONTENT_DB.prepare('SELECT brand, ids FROM project_order').all<{ brand: string; ids: string }>()
  return c.json({ order: Object.fromEntries(results.map((r) => [r.brand, JSON.parse(r.ids)])) as ProjectOrder<number> })
})

orderRoutes.put('/', async (c) => {
  const p = projectOrder.safeParse(await c.req.json().catch(() => null))
  if (!p.success) return c.json({ error: 'invalid', message: firstError(p.error) }, 400)
  await c.env.CONTENT_DB.batch([
    c.env.CONTENT_DB.prepare('INSERT INTO project_order (brand, ids) VALUES (?, ?) ON CONFLICT(brand) DO UPDATE SET ids = excluded.ids').bind(p.data.brand, JSON.stringify(p.data.ids)),
    bumpVersion(c.env),
  ])
  return c.json({ ok: true })
})
