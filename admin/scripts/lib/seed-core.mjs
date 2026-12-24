/*
 * The seed itself, over any stores that speak D1 and R2: the local ones, Cloudflare's, or the tests' (test-seed.mjs).
 * Nothing is written until every document passes the Worker's schemas and the Publish checklists.
 *
 *   stores: { CONTENT_DB, MEDIA_DB, MEDIA, ORIGINALS }
 *   photos: { read(path) -> bytes, resize(bytes) -> { w, h, color, variants: [{ w, bytes }] } }
 *   cms:    the module of bundle.mjs
 */
import { randomBytes } from 'node:crypto'

/** "6 acara, 5 lowongan, ..." of what `counts` returns */
export const say = (n) => `${n.events} acara, ${n.roles} lowongan, ${n.projects} proyek, ${n.brands} brand, ${n.materials} material, ${n.pages} halaman, ${n.media} foto, ${n.files} PDF`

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

/** Every PDF a brand points at (a Catalogue). */
const walkFiles = (brands, visit) => brands.forEach((b) => b.catalogues.forEach((k) => k.file && visit(k)))

const baseName = (path) => path.slice(path.lastIndexOf('/') + 1)
/**
 * "/home/events/surfaces-in-light.webp" -> "surfaces-in-light-3fa9c1d2". Random, as the Worker's: no two runs share
 * a photo, so a run that fails can only clean up its own.
 */
export function photoId(path) {
  const base = baseName(path).replace(/\.[a-z0-9]+$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40)
  return `${base || 'image'}-${randomBytes(4).toString('hex')}`
}

/** What `--only=<part>` adds to a database that already has the rest: its content, the tables it fills, its pages. */
export const PARTS = {
  pages: { content: ['homePage', 'aboutPage', 'site'], tables: [], pages: ['home', 'about', 'site'], what: 'pengaturan Halaman Beranda, Halaman Tentang, atau Kontak & Footer' },
  projects: { content: ['projects', 'projectsPage'], tables: ['projects', 'project_order'], pages: ['projects'], what: 'proyek atau pengaturan Halaman Proyek' },
  materials: { content: ['brands', 'materials', 'materialsPage'], tables: ['brands', 'materials', 'catalogue_order'], pages: ['materials'], what: 'brand, material, atau pengaturan Halaman Brand & Material' },
}
/** Every string of `v` replaced where `swap` has another: a project names some of its photos by id alone. */
const swapIds = (v, swap) =>
  typeof v === 'string' ? (swap.get(v) ?? v) : Array.isArray(v) ? v.map((x) => swapIds(x, swap)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swapIds(x, swap)])) : v

/**
 * The built-in content with library photo ids, checked. Throws with every problem when something would not publish.
 * `only`: just that part of PARTS.
 */
export async function prepare(cms, photos, { only } = {}) {
  const source = cms.builtin()
  const { events, roles, projects, brands, materials, careers: careersPage, eventsPage, projectsPage, materialsPage, homePage, aboutPage, site } = source
  const all = { events, roles, projects, brands, materials, careers: careersPage, eventsPage, projectsPage, materialsPage, homePage, aboutPage, site }
  const brandSlugs = brands.map((b) => b.slug)
  let content = structuredClone(only ? Object.fromEntries(PARTS[only].content.map((k) => [k, all[k]])) : all)

  const library = new Map() // path -> { path, id, bytes, alt }
  const found = []
  walkPhotos(content, (p) => p.id && found.push(p))
  // some places need no alt text (a photo cut to a shape): the library takes it from one that has it
  for (const p of found) if (!library.get(p.id)?.alt.id) library.set(p.id, { path: p.id, alt: { ...p.alt } })
  await Promise.all([...library.values()].map(async (p) => {
    p.bytes = await photos.read(p.path)
    p.id = photoId(p.path)
  }))
  const files = new Map() // path -> { path, id, name, bytes }
  walkFiles(content.brands ?? [], (k) => files.set(k.file, { path: k.file, id: photoId(k.file), name: k.name }))
  await Promise.all([...files.values()].map(async (f) => (f.bytes = await photos.read(f.path))))
  content = swapIds(content, new Map([...library, ...files].map(([path, p]) => [path, p.id])))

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
  const materialsDoc = content.materialsPage && checked('Halaman Brand & Material', schemas.materialsPage, content.materialsPage, checklist.materialsPageIssues)
  const docs = {
    only,
    events: (content.events ?? []).map((e) => checked(`Acara ${e.slug}`, schemas.eventContent, e, checklist.eventIssues)),
    roles: (content.roles ?? []).map((r) => checked(`Lowongan ${r.slug}`, schemas.roleContent, r, (d) => checklist.roleIssues(d, careers))),
    projects: (content.projects ?? []).map((p) => checked(`Proyek ${p.slug}`, schemas.projectContent, p, (d) => checklist.projectIssues(d, brandSlugs))),
    projectOrder: content.projects ? source.projectOrder : {},
    brands: (content.brands ?? []).map((b) => checked(`Brand ${b.slug}`, schemas.brandContent, b, (d) => checklist.brandIssues(d, materialsDoc))),
    materials: (content.materials ?? []).map((m) => checked(`Material ${m.slug}`, schemas.materialContent, m, (d) => checklist.materialIssues(d, materialsDoc, brandSlugs))),
    pages: {
      ...(careers ? { careers, events: checked('Halaman Events', schemas.eventsPage, content.eventsPage, checklist.eventsPageIssues) } : {}),
      ...(content.projectsPage ? { projects: checked('Halaman Proyek', schemas.projectsPage, content.projectsPage, checklist.projectsPageIssues) } : {}),
      ...(materialsDoc ? { materials: materialsDoc } : {}),
      ...(content.site
        ? {
            home: checked('Halaman Beranda', schemas.homePage, content.homePage, checklist.homePageIssues),
            about: checked('Halaman Tentang', schemas.aboutPage, content.aboutPage, checklist.aboutPageIssues),
            site: checked('Kontak & Footer', schemas.siteSettings, content.site, checklist.siteSettingsIssues),
          }
        : {}),
    },
  }
  // two files under one id would show the wrong photo
  if (new Set([...library.values()].map((p) => p.id)).size !== library.size) problems.push('Dua foto mendapat id yang sama.')
  if (problems.length) throw new Error(`Data awal belum memenuhi syarat Publish, tidak ada yang ditulis:\n- ${problems.join('\n- ')}`)
  return { ...docs, photos: [...library.values()], files: [...files.values()] }
}

const CONTENT_TABLES = ['events', 'roles', 'projects', 'brands', 'materials', 'pages']

/** How many rows each table holds: { events, roles, projects, brands, materials, pages, media, files }. */
export async function counts({ CONTENT_DB, MEDIA_DB }) {
  const n = async (db, table) => Number((await db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).first()).n)
  const tables = [...CONTENT_TABLES.map((t) => [CONTENT_DB, t]), [MEDIA_DB, 'media'], [MEDIA_DB, 'files']]
  return Object.fromEntries(await Promise.all(tables.map(async ([db, t]) => [t, await n(db, t)])))
}

const objectKeys = (id, widths) => widths.map((w) => `media/${id}-${w}.webp`)
const fileKey = (id) => `media/${id}.pdf`

/** Empty the content and the photo library (never the accounts). */
export async function reset(stores, { cms }) {
  const { CONTENT_DB } = stores
  await CONTENT_DB.batch([...[...CONTENT_TABLES, 'project_order', 'catalogue_order', 'previews'].map((t) => CONTENT_DB.prepare(`DELETE FROM ${t}`)), cms.bumpVersion(stores)])
  await deleteUploads(stores)
}

async function deleteUploads({ MEDIA_DB, MEDIA, ORIGINALS }) {
  const { results } = await MEDIA_DB.prepare('SELECT id, sizes, original_key FROM media').all()
  for (const m of results) {
    await MEDIA.delete(objectKeys(m.id, JSON.parse(m.sizes)))
    if (m.original_key) await ORIGINALS.delete(m.original_key)
    await MEDIA_DB.prepare('DELETE FROM media WHERE id = ?').bind(m.id).run()
  }
  for (const f of (await MEDIA_DB.prepare('SELECT id FROM files').all()).results) {
    await MEDIA.delete(fileKey(f.id))
    await MEDIA_DB.prepare('DELETE FROM files WHERE id = ?').bind(f.id).run()
  }
}

const LEFTOVER_MINUTES = 15

/**
 * Uploads of an earlier seed that broke off (connection lost, window closed): no content at all, and every one is
 * the seed's own and not recent. Recent ones may belong to a seed that is running in another window.
 */
async function onlyLeftovers({ MEDIA_DB }, n) {
  if (CONTENT_TABLES.some((t) => n[t]) || !(n.media + n.files)) return false
  const { others, newest } = await MEDIA_DB.prepare("SELECT SUM(created_by IS NOT 'seed') AS others, MAX(created_at) AS newest FROM (SELECT created_by, created_at FROM media UNION ALL SELECT created_by, created_at FROM files)").first()
  if (Number(others)) return false
  if (Date.now() - Date.parse(newest) < LEFTOVER_MINUTES * 60_000)
    throw new Error(`Ada ${n.media + n.files} file dari pengisian yang baru saja berjalan. Kalau tidak ada jendela lain yang sedang mengisi, coba lagi ${LEFTOVER_MINUTES} menit lagi: sisanya lalu dibersihkan otomatis.`)
  return true
}

/**
 * Write everything `prepare` returned. Refuses a database that already holds content; one part (`only`) is added to
 * whatever is there, unless something of that part is.
 *   signal: stops it, cleaning up, as a failure would
 *   settle: ms to wait before asking whether a final write without an answer arrived after all
 */
export async function seed(stores, prepared, { cms, photos, log = () => {}, signal, settle = 0 }) {
  const { CONTENT_DB, MEDIA_DB, MEDIA, ORIGINALS } = stores
  const refuse = (n) => {
    throw new Error(`Database sudah berisi (${say(n)}), tidak ada yang ditulis.`)
  }
  const { only } = prepared
  const part = only && PARTS[only]
  const refuseFilled = async () => {
    const some = [...part.tables.map((t) => `SELECT 1 AS n FROM ${t}`), 'SELECT 1 AS n FROM pages WHERE key IN (SELECT value FROM json_each(?))'].join(' UNION ALL ')
    if (await CONTENT_DB.prepare(`${some} LIMIT 1`).bind(JSON.stringify(part.pages)).first()) throw new Error(`Database sudah berisi ${part.what}, tidak ada yang ditulis.`)
  }
  const before = await counts(stores)
  if (part) await refuseFilled()
  else if (await onlyLeftovers(stores, before)) {
    log(`  membersihkan ${before.media + before.files} file sisa pengisian yang terputus`)
    await deleteUploads(stores)
  } else if (Object.values(before).some(Boolean)) refuse(before)

  // photos and PDFs first: content never points at a photo that is not there
  const written = []
  /** a row of the final write that names photos of this run alone: tells whether the write arrived */
  const proofPage = only === 'pages' ? 'home' : 'projects'
  const [proofRow, proofDoc] = only === 'materials' ? [`brands WHERE slug = '${prepared.brands[0].slug}'`, prepared.brands[0]] : [`pages WHERE key = '${proofPage}'`, prepared.pages[proofPage]]
  let sent = false
  try {
    let done = 0
    await pool(prepared.photos, 3, signal, async (p) => {
      const { w, h, color, variants } = await photos.resize(p.bytes)
      const filename = baseName(p.path)
      const originalKey = `${p.id}/${filename.replace(/[^\w.-]+/g, '_')}`
      const keys = objectKeys(p.id, variants.map((v) => v.w))
      written.push({ table: 'media', id: p.id, keys, originalKey })
      await Promise.all(variants.map((v, i) => MEDIA.put(keys[i], v.bytes, { httpMetadata: { contentType: 'image/webp', cacheControl: FOREVER } })))
      const type = TYPES[filename.split('.').pop().toLowerCase()] ?? 'application/octet-stream'
      await ORIGINALS.put(originalKey, p.bytes, { httpMetadata: { contentType: type } })
      await MEDIA_DB.prepare('INSERT INTO media (id, filename, w, h, color, sizes, bytes, original_bytes, original_key, alt_en, alt_id, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(p.id, filename, w, h, color, JSON.stringify(variants.map((v) => v.w)), variants.reduce((s, v) => s + v.bytes.byteLength, 0), p.bytes.byteLength, originalKey, p.alt.en, p.alt.id, WHO)
        .run()
      log(`  foto ${++done}/${prepared.photos.length}  ${p.id}`)
    })

    await pool(prepared.files, 2, signal, async (f) => {
      written.push({ table: 'files', id: f.id, keys: [fileKey(f.id)] })
      await MEDIA.put(fileKey(f.id), f.bytes, { httpMetadata: { contentType: 'application/pdf', cacheControl: FOREVER } })
      await MEDIA_DB.prepare('INSERT INTO files (id, filename, bytes, created_by) VALUES (?, ?, ?, ?)').bind(f.id, f.name, f.bytes.byteLength, WHO).run()
      log(`  PDF ${f.name}`)
    })

    // the uploads take a while: someone may have started in the dashboard meanwhile
    const now = await counts(stores)
    if (part) await refuseFilled()
    else if (CONTENT_TABLES.some((t) => now[t]) || now.media !== prepared.photos.length || now.files !== prepared.files.length) refuse(now)
    signal?.throwIfAborted()

    const at = new Date().toISOString()
    const row = (table, order, value, c) => {
      const json = JSON.stringify(c)
      return CONTENT_DB.prepare(
        `INSERT INTO ${table} (slug, state, title, ${order}, draft, published, dirty, created_by, updated_by, created_at, updated_at, published_at) VALUES (?, 'published', ?, ?, ?, ?, 0, ?, ?, ?, ?, ?)`,
      ).bind(c.slug, (c.name ?? c.title.id).trim(), value, json, json, WHO, WHO, at, at, at)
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
      ...prepared.brands.map((b) => row('brands', 'category', b.category.id.trim(), b)),
      ...prepared.materials.map((m) => row('materials', 'brand', m.brand, m)),
      ...[['brand', 'brands'], ['material', 'materials']]
        .filter(([, table]) => prepared[table].length)
        .map(([kind, table]) =>
          CONTENT_DB.prepare(`INSERT INTO catalogue_order (kind, ids) SELECT ?1, json_group_array(id) FROM (SELECT p.id FROM json_each(?2) AS j JOIN ${table} AS p ON p.slug = j.value ORDER BY j.key)`).bind(kind, JSON.stringify(prepared[table].map((x) => x.slug))),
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
      const live = await CONTENT_DB.prepare(`SELECT published FROM ${proofRow}`).first().catch((cause) => {
        throw new Error('Koneksi terputus saat menulis konten, dan database tidak bisa dibaca untuk memastikan hasilnya. Tidak ada yang dihapus. Cek dengan --dry-run setelah koneksi kembali.', { cause })
      })
      if (live?.published === JSON.stringify(proofDoc)) return counts(stores)
    }
    // leave the stores as empty as they were, so the seed can simply run again
    const failed = []
    for (const w of written) {
      const files = await Promise.allSettled([MEDIA.delete(w.keys), w.originalKey && ORIGINALS.delete(w.originalKey)])
      // the row last: it is what a later run finds leftovers by
      const row = files.every((f) => f.status === 'fulfilled') && (await MEDIA_DB.prepare(`DELETE FROM ${w.table} WHERE id = ?`).bind(w.id).run().then(() => true, () => false))
      if (!row) failed.push(w.id)
    }
    if (failed.length) throw new Error(`${error.message}\n${failed.length} file belum terhapus dari penyimpanan: ${failed.join(', ')}. Jalankan lagi setelah ${LEFTOVER_MINUTES} menit; yang tercatat di database dibersihkan otomatis.`, { cause: error })
    throw error
  }
  return counts(stores)
}
