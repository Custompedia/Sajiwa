/*
 * The seed itself, over any stores that speak D1 and R2: the local ones, Cloudflare's, or the tests' (test-seed.mjs).
 * Nothing is written until every document passes the Worker's schemas and the Publish checklists.
 *
 *   stores: { CONTENT_DB, MEDIA_DB, MEDIA, ORIGINALS }
 *   photos: { read(path) -> bytes, resize(bytes) -> { w, h, color, variants: [{ w, bytes }] } }
 *   cms:    the module of bundle.mjs
 */
import { randomBytes } from 'node:crypto'

const WHO = 'seed'
const FOREVER = 'public, max-age=31536000, immutable' // as the Worker sets it: a file never changes under its name
const TYPES = { webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', avif: 'image/avif' }

/**
 * A few at a time: resizing fills the CPU, and uploads the connection. After a failure (or `signal`) nothing new
 * starts, and it throws only once the running ones are done: whatever is cleaned up then is not written again.
 */
async function pool(items, size, signal, work) {
  const queue = [...items]
  let failed = false
  const lanes = await Promise.allSettled(Array.from({ length: Math.min(size, queue.length) }, async () => {
    while (queue.length && !failed) {
      try {
        signal?.throwIfAborted()
        await work(queue.shift())
      } catch (error) {
        failed = true
        throw error
      }
    }
  }))
  const bad = lanes.find((l) => l.status === 'rejected')
  if (bad) throw bad.reason
}

const isPhoto = (v) => v && typeof v === 'object' && typeof v.id === 'string' && 'alt' in v
function walkPhotos(v, visit) {
  if (Array.isArray(v)) v.forEach((x) => walkPhotos(x, visit))
  else if (v && typeof v === 'object') {
    if (isPhoto(v)) visit(v)
    Object.values(v).forEach((x) => walkPhotos(x, visit))
  }
}

const baseName = (path) => path.slice(path.lastIndexOf('/') + 1)
/**
 * "/home/events/surfaces-in-light.webp" -> "surfaces-in-light-3fa9c1d2". Random, as the Worker's: no two runs share
 * a photo, so a run that fails can only clean up its own.
 */
export function photoId(path) {
  const base = baseName(path).replace(/\.[a-z0-9]+$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40)
  return `${base || 'image'}-${randomBytes(4).toString('hex')}`
}

/** What `--only=projects` adds to a database that already has the rest. */
const PROJECT_PARTS = ['projects', 'projectsPage']
/** Every string of `v` replaced where `swap` has another: a project names some of its photos by id alone. */
const swapIds = (v, swap) =>
  typeof v === 'string' ? (swap.get(v) ?? v) : Array.isArray(v) ? v.map((x) => swapIds(x, swap)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swapIds(x, swap)])) : v

/**
 * The built-in content with library photo ids, checked. Throws with every problem when something would not publish.
 * `only: 'projects'` takes just the projects and their page.
 */
export async function prepare(cms, photos, { only } = {}) {
  const source = cms.builtin()
  const all = { events: source.events, roles: source.roles, projects: source.projects, careers: source.careers, eventsPage: source.eventsPage, projectsPage: source.projectsPage }
  let content = structuredClone(only ? Object.fromEntries(PROJECT_PARTS.map((k) => [k, all[k]])) : all)

  const library = new Map() // path -> { path, id, bytes, alt }
  const found = []
  walkPhotos(content, (p) => p.id && found.push(p))
  for (const p of found) if (!library.has(p.id)) library.set(p.id, { path: p.id, alt: { ...p.alt } })
  await Promise.all([...library.values()].map(async (p) => {
    p.bytes = await photos.read(p.path)
    p.id = photoId(p.path)
  }))
  content = swapIds(content, new Map([...library].map(([path, p]) => [path, p.id])))

  const { schemas, checklist } = cms
  const problems = []
  /** The document as the Worker would store it: a later save without changes then stays "tidak ada perubahan". */
  const checked = (what, schema, doc, issues) => {
    const parsed = schema.safeParse(doc)
    if (!parsed.success) {
      for (const i of parsed.error.issues) problems.push(`${what}: ${i.path.join('.')}: ${i.message}`)
      return doc
    }
    for (const i of issues(parsed.data)) problems.push(`${what}: ${checklist.issueText(i)}`)
    return parsed.data
  }
  const careers = content.careers && checked('Halaman Careers', schemas.careersPage, content.careers, checklist.careersPageIssues)
  const docs = {
    only,
    events: (content.events ?? []).map((e) => checked(`Acara ${e.slug}`, schemas.eventContent, e, checklist.eventIssues)),
    roles: (content.roles ?? []).map((r) => checked(`Lowongan ${r.slug}`, schemas.roleContent, r, (d) => checklist.roleIssues(d, careers))),
    projects: content.projects.map((p) => checked(`Proyek ${p.slug}`, schemas.projectContent, p, checklist.projectIssues)),
    projectOrder: source.projectOrder,
    pages: {
      ...(careers ? { careers, events: checked('Halaman Events', schemas.eventsPage, content.eventsPage, checklist.eventsPageIssues) } : {}),
      projects: checked('Halaman Proyek', schemas.projectsPage, content.projectsPage, checklist.projectsPageIssues),
    },
  }
  // two files under one id would show the wrong photo
  if (new Set([...library.values()].map((p) => p.id)).size !== library.size) problems.push('Dua foto mendapat id yang sama.')
  if (problems.length) throw new Error(`Data awal belum memenuhi syarat Publish, tidak ada yang ditulis:\n- ${problems.join('\n- ')}`)
  return { ...docs, photos: [...library.values()] }
}

/** How many rows each table holds: { events, roles, projects, pages, media }. */
export async function counts({ CONTENT_DB, MEDIA_DB }) {
  const n = async (db, table) => Number((await db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).first()).n)
  const [events, roles, projects, pages, media] = await Promise.all([n(CONTENT_DB, 'events'), n(CONTENT_DB, 'roles'), n(CONTENT_DB, 'projects'), n(CONTENT_DB, 'pages'), n(MEDIA_DB, 'media')])
  return { events, roles, projects, pages, media }
}

const objectKeys = (id, widths) => widths.map((w) => `media/${id}-${w}.webp`)

/** Empty the content and the photo library (never the accounts). */
export async function reset(stores, { cms }) {
  const { CONTENT_DB } = stores
  await CONTENT_DB.batch([...['events', 'roles', 'projects', 'project_order', 'pages', 'previews'].map((t) => CONTENT_DB.prepare(`DELETE FROM ${t}`)), cms.bumpVersion(stores)])
  await deletePhotos(stores)
}

async function deletePhotos({ MEDIA_DB, MEDIA, ORIGINALS }) {
  const { results } = await MEDIA_DB.prepare('SELECT id, sizes, original_key FROM media').all()
  for (const m of results) {
    await MEDIA.delete(objectKeys(m.id, JSON.parse(m.sizes)))
    if (m.original_key) await ORIGINALS.delete(m.original_key)
    await MEDIA_DB.prepare('DELETE FROM media WHERE id = ?').bind(m.id).run()
  }
}

const LEFTOVER_MINUTES = 15

/**
 * Photos of an earlier seed that broke off (connection lost, window closed): no content at all, and every photo is
 * the seed's own and not recent. Recent ones may belong to a seed that is running in another window.
 */
async function onlyLeftovers({ MEDIA_DB }, n) {
  if (n.events || n.roles || n.projects || n.pages || !n.media) return false
  const { others, newest } = await MEDIA_DB.prepare("SELECT SUM(created_by IS NOT 'seed') AS others, MAX(created_at) AS newest FROM media").first()
  if (Number(others)) return false
  if (Date.now() - Date.parse(newest) < LEFTOVER_MINUTES * 60_000)
    throw new Error(`Ada ${n.media} foto dari pengisian yang baru saja berjalan. Kalau tidak ada jendela lain yang sedang mengisi, coba lagi ${LEFTOVER_MINUTES} menit lagi: sisanya lalu dibersihkan otomatis.`)
  return true
}

/**
 * Write everything `prepare` returned. Refuses a database that already holds content; projects alone are added to
 * whatever is there, unless it already has a project or the projects page.
 *   signal: stops it, cleaning up, as a failure would
 *   settle: ms to wait before asking whether a final write without an answer arrived after all
 */
export async function seed(stores, prepared, { cms, photos, log = () => {}, signal, settle = 0 }) {
  const { CONTENT_DB, MEDIA_DB, MEDIA, ORIGINALS } = stores
  const refuse = (n) => {
    throw new Error(`Database sudah berisi (${n.events} acara, ${n.roles} lowongan, ${n.projects} proyek, ${n.pages} halaman, ${n.media} foto), tidak ada yang ditulis.`)
  }
  const { only } = prepared
  const hasProjects = async () => !!(await CONTENT_DB.prepare("SELECT 1 AS n FROM projects UNION ALL SELECT 1 FROM project_order UNION ALL SELECT 1 FROM pages WHERE key = 'projects' LIMIT 1").first())
  const refuseProjects = () => {
    throw new Error('Database sudah berisi proyek atau pengaturan Halaman Proyek, tidak ada yang ditulis.')
  }
  const before = await counts(stores)
  if (only) {
    if (await hasProjects()) refuseProjects()
  } else if (await onlyLeftovers(stores, before)) {
    log(`  membersihkan ${before.media} foto sisa pengisian yang terputus`)
    await deletePhotos(stores)
  } else if (Object.values(before).some(Boolean)) refuse(before)

  // photos first: content never points at a photo that is not there
  const written = []
  let sent = false
  try {
    let done = 0
    await pool(prepared.photos, 3, signal, async (p) => {
      const { w, h, color, variants } = await photos.resize(p.bytes)
      const filename = baseName(p.path)
      const originalKey = `${p.id}/${filename.replace(/[^\w.-]+/g, '_')}`
      const keys = objectKeys(p.id, variants.map((v) => v.w))
      written.push({ id: p.id, keys, originalKey })
      await Promise.all(variants.map((v, i) => MEDIA.put(keys[i], v.bytes, { httpMetadata: { contentType: 'image/webp', cacheControl: FOREVER } })))
      const type = TYPES[filename.split('.').pop().toLowerCase()] ?? 'application/octet-stream'
      await ORIGINALS.put(originalKey, p.bytes, { httpMetadata: { contentType: type } })
      await MEDIA_DB.prepare('INSERT INTO media (id, filename, w, h, color, sizes, bytes, original_bytes, original_key, alt_en, alt_id, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(p.id, filename, w, h, color, JSON.stringify(variants.map((v) => v.w)), variants.reduce((s, v) => s + v.bytes.byteLength, 0), p.bytes.byteLength, originalKey, p.alt.en, p.alt.id, WHO)
        .run()
      log(`  foto ${++done}/${prepared.photos.length}  ${p.id}`)
    })

    // the uploads take a while: someone may have started in the dashboard meanwhile
    const now = await counts(stores)
    if (only) {
      if (await hasProjects()) refuseProjects()
    } else if (now.events || now.roles || now.projects || now.pages || now.media !== prepared.photos.length) refuse(now)
    signal?.throwIfAborted()

    const at = new Date().toISOString()
    const row = (table, order, value, c) => {
      const json = JSON.stringify(c)
      return CONTENT_DB.prepare(
        `INSERT INTO ${table} (slug, state, title, ${order}, draft, published, dirty, created_by, updated_by, created_at, updated_at, published_at) VALUES (?, 'published', ?, ?, ?, ?, 0, ?, ?, ?, ?, ?)`,
      ).bind(c.slug, c.title.id.trim(), value, json, json, WHO, WHO, at, at, at)
    }
    // one batch: all of the content appears on the website, or none of it
    sent = true
    await CONTENT_DB.batch([
      ...prepared.events.map((e) => row('events', 'starts_at', e.startsAt, e)),
      ...prepared.roles.map((r) => row('roles', 'posted', r.posted, r)),
      ...prepared.projects.map((p) => row('projects', 'brands', JSON.stringify(p.brands), p)),
      // the rows' ids are known only once they are in
      ...Object.entries(prepared.projectOrder).map(([brand, slugs]) =>
        CONTENT_DB.prepare('INSERT INTO project_order (brand, ids) SELECT ?1, json_group_array(id) FROM (SELECT p.id FROM json_each(?2) AS j JOIN projects AS p ON p.slug = j.value ORDER BY j.key)').bind(brand, JSON.stringify(slugs)),
      ),
      ...Object.entries(prepared.pages).map(([key, doc]) => {
        const json = JSON.stringify(doc)
        return CONTENT_DB.prepare('INSERT INTO pages (key, draft, published, dirty, updated_by, updated_at, published_at) VALUES (?, ?, ?, 0, ?, ?, ?)').bind(key, json, json, WHO, at, at)
      }),
      cms.bumpVersion(stores),
    ])
  } catch (error) {
    // the content may be live although its answer got lost: then its photos must stay
    if (sent) {
      if (settle) await new Promise((done) => setTimeout(done, settle))
      const live = await CONTENT_DB.prepare("SELECT published FROM pages WHERE key = 'projects'").first().catch((cause) => {
        throw new Error('Koneksi terputus saat menulis konten, dan database tidak bisa dibaca untuk memastikan hasilnya. Tidak ada yang dihapus. Cek dengan --dry-run setelah koneksi kembali.', { cause })
      })
      // the photo ids in it are this run's alone
      if (live?.published === JSON.stringify(prepared.pages.projects)) return counts(stores)
    }
    // leave the stores as empty as they were, so the seed can simply run again
    const failed = []
    for (const w of written) {
      const files = await Promise.allSettled([MEDIA.delete(w.keys), ORIGINALS.delete(w.originalKey)])
      // the row last: it is what a later run finds leftovers by
      const row = files.every((f) => f.status === 'fulfilled') && (await MEDIA_DB.prepare('DELETE FROM media WHERE id = ?').bind(w.id).run().then(() => true, () => false))
      if (!row) failed.push(w.id)
    }
    if (failed.length) throw new Error(`${error.message}\n${failed.length} foto belum terhapus dari penyimpanan: ${failed.join(', ')}. Jalankan lagi setelah ${LEFTOVER_MINUTES} menit; yang tercatat di database dibersihkan otomatis.`, { cause: error })
    throw error
  }
  return counts(stores)
}
