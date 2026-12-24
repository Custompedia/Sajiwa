import { Hono, type Context } from 'hono'
import type { z } from 'zod'
import { now, type AppEnv, type Env } from './env'
import { isUniqueError } from './auth'
import { firstError } from './validate'
import { brandContent, catalogueOrder, eventContent, materialContent, projectContent, projectOrder, roleContent } from './schemas'
import { bumpVersion } from './version'
import { createPreview, langOf } from './preview'
import { missingMediaIssues } from './mediaRefs'
import { readPage } from './pages'
import { brandIssues, eventIssues, issuesMessage, materialIssues, projectIssues, roleIssues, type Issue } from '../../shared/checklist'
import type { BrandContent, CareersPage, EventContent, MaterialContent, MaterialsPage, ProjectContent, ProjectOrder, RecordState, RoleContent } from '../../shared/content'

/*
 * Events, roles, projects, brands and materials share one life (spec "Alur konten"):
 *   Draft ──Publish──► Tayang ──Turunkan──► Diturunkan ──Publish──► Tayang;  any ──► Trash ──► Pulihkan / Hapus permanen
 * Saving changes only `draft`. Publish copies it to `published` and changes meta.version in one D1 batch, so a
 * failure halfway leaves both as they were. The address (slug) is fixed from the first Publish on, so a shared link
 * never breaks. Events sort by start and roles by the date they were posted;
 * projects have an order per brand (orderRoutes), brands and materials one each (catalogueOrderRoutes), which are live
 * as soon as they are saved. A brand cannot leave the website while something live names it.
 */

export type Kind = 'event' | 'role' | 'project' | 'brand' | 'material'
type Content = EventContent | RoleContent | ProjectContent | BrandContent | MaterialContent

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
  brand: {
    table: 'brands',
    noun: 'Brand',
    schema: brandContent as z.ZodType<Content>,
    order: 'category',
    orderOf: (c: Content) => (c as BrandContent).category.id.trim(),
    cols: "category, json_extract(draft, '$.photo.id') AS poster, json_extract(draft, '$.group') AS grp",
  },
  material: {
    table: 'materials',
    noun: 'Material',
    schema: materialContent as z.ZodType<Content>,
    order: 'brand',
    orderOf: (c: Content) => (c as MaterialContent).brand,
    cols: "brand, json_extract(draft, '$.photos[0].id') AS poster, json_extract(draft, '$.group') AS grp",
  },
}

/** The Indonesian title (a brand's name), for lists and search. */
const titleOf = (c: Content) => ('name' in c ? c.name.trim() : c.title.id.trim() || c.title.en.trim()) || 'Tanpa judul'

/** The addresses of the brands on the website. */
async function liveBrands(env: Env) {
  const { results } = await env.CONTENT_DB.prepare("SELECT slug FROM brands WHERE state = 'published'").all<{ slug: string }>()
  return results.map((r) => r.slug)
}
const page = async <T,>(env: Env, key: 'careers' | 'materials') => (await readPage(env, key)).published as T | null

async function checklistOf(env: Env, kind: Kind, content: Content): Promise<Issue[]> {
  if (kind === 'event') return eventIssues(content as EventContent)
  if (kind === 'project') return projectIssues(content as ProjectContent, await liveBrands(env))
  if (kind === 'brand') return brandIssues(content as BrandContent, await page<MaterialsPage>(env, 'materials'))
  if (kind === 'material') return materialIssues(content as MaterialContent, ...(await Promise.all([page<MaterialsPage>(env, 'materials'), liveBrands(env)])))
  return roleIssues(content as RoleContent, await page<CareersPage>(env, 'careers'))
}

/** What on the website still names this brand, as the message to show; null when it may leave. */
async function brandInUse(env: Env, slug: string) {
  const [materials, projects] = await env.CONTENT_DB.batch<{ title: string }>([
    env.CONTENT_DB.prepare("SELECT title FROM materials WHERE state = 'published' AND json_extract(published, '$.brand') = ? ORDER BY title").bind(slug),
    env.CONTENT_DB.prepare("SELECT title FROM projects WHERE state = 'published' AND EXISTS (SELECT 1 FROM json_each(published, '$.brands') WHERE value = ?) ORDER BY title").bind(slug),
  ])
  const some = (what: string, rows: { title: string }[]) =>
    rows.length ? [`${rows.length} ${what} (${rows.slice(0, 3).map((r) => r.title).join(', ')}${rows.length > 3 ? ', ...' : ''})`] : []
  const used = [...some('material', materials.results), ...some('proyek', projects.results)]
  return used.length ? `Brand ini masih dipakai ${used.join(' dan ')} yang tayang. Ganti brand-nya atau turunkan dulu.` : null
}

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
  const issuesOf = async (env: Env, content: Content) => (await Promise.all([checklistOf(env, kind, content), missingMediaIssues(env, content)])).flat()
  /** The refusal when a live brand is still named by something live. */
  const heldBy = async (c: Context<AppEnv>, r: Row) => {
    const message = kind === 'brand' && r.state === 'published' ? await brandInUse(c.env, r.slug) : null
    return message ? c.json({ error: 'in_use', message }, 409) : null
  }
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
    const held = await heldBy(c, r)
    if (held) return held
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
    const held = await heldBy(c, r)
    if (held) return held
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

/** The order of the brands or the materials on the website (/api/brands/order, /api/materials/order). */
export function catalogueOrderRoutes(kind: 'brand' | 'material') {
  const app = new Hono<AppEnv>()
  app.get('/', async (c) => {
    const r = await c.env.CONTENT_DB.prepare('SELECT ids FROM catalogue_order WHERE kind = ?').bind(kind).first<{ ids: string }>()
    return c.json({ ids: r ? (JSON.parse(r.ids) as number[]) : [] })
  })
  app.put('/', async (c) => {
    const p = catalogueOrder.safeParse(await c.req.json().catch(() => null))
    if (!p.success) return c.json({ error: 'invalid', message: firstError(p.error) }, 400)
    await c.env.CONTENT_DB.batch([
      c.env.CONTENT_DB.prepare('INSERT INTO catalogue_order (kind, ids) VALUES (?, ?) ON CONFLICT(kind) DO UPDATE SET ids = excluded.ids').bind(kind, JSON.stringify(p.data.ids)),
      bumpVersion(c.env),
    ])
    return c.json({ ok: true })
  })
  return app
}
