import assert from 'node:assert/strict'
import { loadCms } from '../scripts/lib/bundle.mjs'
import { publicPhotos } from '../scripts/lib/photos.mjs'
import { counts, photoId, prepare, reset, seed } from '../scripts/lib/seed-core.mjs'
import { addUser, client, makeEnv, setupCache } from './harness.mjs'

/* The seed (scripts/seed.mjs) on in-memory databases and buckets: never .wrangler, never Cloudflare. */

const checks = []
const check = (name) => (checks.push(name), console.log('PASS', name))
const cms = await loadCms()
/** 19 of the events and careers, 197 of the projects, 109 of the brands and materials, 20 more of the home and about pages and the footer */
const PHOTOS = 345
const PDFS = 6
const FULL = { events: 6, roles: 5, projects: 20, brands: 5, materials: 34, pages: 7, media: PHOTOS, files: PDFS }
const EMPTY = Object.fromEntries(Object.keys(FULL).map((k) => [k, 0]))
/** files of a full seed: three sizes and an original per photo, and the PDFs */
const STORED = PHOTOS * 4 + PDFS
const source = cms.builtin()
const MEDIA_PATH = /^media\/[a-z0-9-]+-\d+\.webp$/ // shared/media.ts, without the leading slash

/** Photos without files or resizing: the path is the content. */
const stub = {
  read: async (path) => new TextEncoder().encode(path),
  resize: async (bytes) => ({ w: 1000, h: 1250, color: '#a1b2c3', variants: [640, 960, 1000].map((w) => ({ w, bytes })) }),
}
const options = { cms, photos: stub }
const all = (db, sql) => db.db.prepare(sql).all()

// --- a first run ----------------------------------------------------------------------------------------------------
setupCache()
const env = await makeEnv()
await addUser(env, { username: 'sajiwa', password: 'rahasia-123' })
const version = () => env.CONTENT_DB.db.prepare("SELECT value FROM meta WHERE key = 'version'").get().value
const firstVersion = version()
const prepared = await prepare(cms, stub)
assert.deepEqual(await seed(env, prepared, options), FULL)
assert.notEqual(version(), firstVersion)
check('an empty database gets 6 events, 5 roles, 20 projects, 5 brands, 34 materials, 7 pages, their photos and PDFs, and a new version')

for (const [table, order, key] of [['events', 'starts_at', 'startsAt'], ['roles', 'posted', 'posted'], ['projects', 'brands', 'brands'], ['materials', 'brand', 'brand'], ['brands', 'category', 'category']])
  for (const r of all(env.CONTENT_DB, `SELECT * FROM ${table}`)) {
    const doc = JSON.parse(r.draft)
    assert.equal(r.published, r.draft)
    assert.deepEqual([r.state, r.dirty, r.slug, r.title, table === 'projects' ? JSON.parse(r[order]) : r[order], r.created_by, r.updated_by, r.trashed_at], ['published', 0, doc.slug, doc.name ?? doc.title.id, table === 'brands' ? doc.category.id : doc[key], 'seed', 'seed', null])
    assert.ok(r.published_at)
  }
assert.ok(all(env.CONTENT_DB, 'SELECT * FROM pages').every((p) => p.published === p.draft && p.dirty === 0 && p.published_at))
check('every row is live without pending changes, its columns taken from the document')

const { checklist } = cms
const doc = (sql) => all(env.CONTENT_DB, sql).map((r) => JSON.parse(r.published))
const [careers] = doc("SELECT published FROM pages WHERE key = 'careers'")
const [eventsPage] = doc("SELECT published FROM pages WHERE key = 'events'")
const [projectsPage] = doc("SELECT published FROM pages WHERE key = 'projects'")
const [materialsPage] = doc("SELECT published FROM pages WHERE key = 'materials'")
const [home] = doc("SELECT published FROM pages WHERE key = 'home'")
const [about] = doc("SELECT published FROM pages WHERE key = 'about'")
const [site] = doc("SELECT published FROM pages WHERE key = 'site'")
const projects = doc('SELECT published FROM projects')
const brands = doc('SELECT published FROM brands')
const materials = doc('SELECT published FROM materials')
const live = brands.map((b) => b.slug)
const issues = [
  ...doc('SELECT published FROM events').flatMap(checklist.eventIssues),
  ...doc('SELECT published FROM roles').flatMap((r) => checklist.roleIssues(r, careers)),
  ...checklist.careersPageIssues(careers),
  ...checklist.eventsPageIssues(eventsPage),
  ...projects.flatMap((p) => checklist.projectIssues(p, live)),
  ...brands.flatMap((b) => checklist.brandIssues(b, materialsPage)),
  ...materials.flatMap((m) => checklist.materialIssues(m, materialsPage, live)),
  ...checklist.materialsPageIssues(materialsPage),
  ...checklist.projectsPageIssues(projectsPage),
  ...checklist.homePageIssues(home),
  ...checklist.aboutPageIssues(about),
  ...checklist.siteSettingsIssues(site),
]
assert.deepEqual(issues, [])
check('every document passes the Publish checklist')

const media = all(env.MEDIA_DB, 'SELECT * FROM media')
assert.ok(media.find((m) => m.id.startsWith('entrance-')).alt_id, 'a photo used without alt text in one place has the one of the other in the library')
const used = cms.photoIds(doc('SELECT published FROM events'), careers, eventsPage, projects, projectsPage, brands, materials, home, about, site)
assert.deepEqual([...used].sort(), media.map((m) => m.id).sort())
for (const m of media) {
  for (const w of JSON.parse(m.sizes)) {
    const name = `media/${m.id}-${w}.webp`
    assert.match(name, MEDIA_PATH)
    assert.equal(env.MEDIA.objects.get(name).options.httpMetadata.contentType, 'image/webp')
  }
  assert.ok(env.ORIGINALS.objects.has(m.original_key))
}
const pdfs = all(env.MEDIA_DB, 'SELECT * FROM files')
assert.deepEqual(brands.flatMap((b) => b.catalogues.map((k) => [k.file, k.name])).sort(), pdfs.map((f) => [f.id, f.filename]).sort())
for (const f of pdfs) assert.equal(env.MEDIA.objects.get(`media/${f.id}.pdf`).options.httpMetadata.contentType, 'application/pdf')
assert.equal(env.MEDIA.objects.size, media.length * 3 + PDFS)
assert.equal(env.ORIGINALS.objects.size, media.length)
check('every photo and PDF in the content has its row, sizes and original, and none is left over')

// the website reads back what it showed before, apart from where the photos live
const paths = new Map([...prepared.photos, ...prepared.files].map((p) => [p.id, p.path]))
const withPaths = JSON.parse(JSON.stringify(await cms.readSnapshot(env)), (_, v) => paths.get(v) ?? v)
assert.equal(withPaths.source, 'cms')
assert.deepEqual({ ...withPaths, source: 'builtin', media: {} }, JSON.parse(JSON.stringify(source)))
assert.ok(source.events.every((e) => e.poster.id.startsWith('/')), 'the built-in content itself is untouched')
check('the website reads the same content from the database as it ships with')

// --- through the dashboard ------------------------------------------------------------------------------------------
const web = client(env)
assert.equal((await web.login('sajiwa', 'rahasia-123')).status, 200)
for (const path of ['/api/events/1', '/api/roles/1', '/api/projects/1', '/api/brands/1', '/api/materials/1', '/api/pages/materials', '/api/pages/careers', '/api/pages/events', '/api/pages/projects', '/api/pages/home', '/api/pages/about', '/api/pages/site']) {
  const { draft } = (await web.request('GET', path)).data
  const saved = await web.request('PUT', path, { content: draft })
  assert.deepEqual([path, saved.status, saved.data.dirty], [path, 200, false])
  assert.equal((await web.request('POST', `${path}/publish`)).status, 200)
}
assert.equal((await web.request('POST', '/api/events/1/takedown')).data.state, 'taken_down')
assert.equal((await web.request('POST', '/api/events/1/publish')).status, 200)
check('in the dashboard seeded content saves without becoming changed, publishes, and can be taken down')

// --- running again --------------------------------------------------------------------------------------------------
const before = version()
await assert.rejects(seed(env, prepared, options), /Database sudah berisi \(6 acara, 5 lowongan, 20 proyek, 5 brand, 34 material, 7 halaman, 345 foto, 6 PDF\)/)
assert.equal(version(), before)
const onlyPhoto = await makeEnv()
onlyPhoto.MEDIA_DB.db.exec("INSERT INTO media (id, filename, w, h, color, sizes) VALUES ('a-1', 'a.webp', 1, 1, '#000000', '[1]')")
await assert.rejects(seed(onlyPhoto, prepared, options), /sudah berisi/)
assert.equal(onlyPhoto.MEDIA.objects.size, 0)
check('a database that already holds content or photos is refused and left alone')

env.CONTENT_DB.db.exec("INSERT INTO previews (token, kind, ref, content, expires_at) VALUES ('t', 'event', 'x', '{}', '2099-01-01')")
const beforeReset = version()
await reset(env, { cms })
assert.notEqual(version(), beforeReset)
assert.deepEqual(await counts(env), EMPTY)
assert.equal(all(env.CONTENT_DB, 'SELECT 1 FROM previews').length, 0)
assert.equal(env.MEDIA.objects.size + env.ORIGINALS.objects.size, 0)
assert.equal(all(env.AUTH_DB, 'SELECT username FROM users')[0].username, 'sajiwa')
assert.deepEqual(await seed(env, prepared, options), FULL)
check('reset empties the content, previews and photos but keeps the accounts; seeding works again after it')

// --- failures -------------------------------------------------------------------------------------------------------
const broken = await makeEnv()
broken.CONTENT_DB.db.exec("CREATE TRIGGER no_pages BEFORE INSERT ON pages BEGIN SELECT RAISE(ABORT, 'no pages'); END") // the last inserts of the batch fail
await assert.rejects(seed(broken, prepared, options), /no pages/)
assert.deepEqual(await counts(broken), EMPTY)
assert.equal(broken.MEDIA.objects.size + broken.ORIGINALS.objects.size, 0)
check('a failure halfway leaves nothing behind')

const files = (e) => e.MEDIA.objects.size + e.ORIGINALS.objects.size
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
const slow = { ...stub, resize: async (bytes) => (await sleep(5), stub.resize(bytes)) }

// the answer to the last write gets lost
const lost = await makeEnv()
const commit = lost.CONTENT_DB.batch.bind(lost.CONTENT_DB)
lost.CONTENT_DB.batch = async (s) => (await commit(s), Promise.reject(new Error('Network connection lost')))
assert.deepEqual(await seed(lost, prepared, options), FULL)
assert.equal(files(lost), STORED)
const unknown = await makeEnv()
const prepareSql = unknown.CONTENT_DB.prepare.bind(unknown.CONTENT_DB)
unknown.CONTENT_DB.batch = async () => {
  unknown.CONTENT_DB.prepare = (sql) => (/^SELECT published/.test(sql) ? { first: async () => Promise.reject(new Error('offline')) } : prepareSql(sql))
  throw new Error('Network connection lost')
}
await assert.rejects(seed(unknown, prepared, options), /Tidak ada yang dihapus/)
assert.equal(files(unknown), STORED)
check('when the last answer is lost, content that did arrive keeps its photos, and nothing is deleted on a guess')

// one photo fails while others are still being written
const partly = await makeEnv()
const put = partly.MEDIA.put.bind(partly.MEDIA)
let puts = 0
partly.MEDIA.put = async (...a) => {
  await sleep(5)
  if (++puts === 14) throw new Error('R2 failed')
  return put(...a)
}
await assert.rejects(seed(partly, prepared, options), /R2 failed/)
await sleep(60)
assert.deepEqual([await counts(partly), files(partly)], [EMPTY, 0])
const stopped = await makeEnv()
const stop = new AbortController()
await assert.rejects(seed(stopped, prepared, { ...options, photos: slow, signal: stop.signal, log: (l) => l.includes(`foto 5/${PHOTOS}`) && stop.abort(new Error('Dihentikan.')) }), /Dihentikan/)
await sleep(60)
assert.deepEqual([await counts(stopped), files(stopped)], [EMPTY, 0])
check('a failed photo or Ctrl+C cleans up after the photos still under way')

// two windows at once
const shared = await makeEnv()
const runs = await Promise.allSettled([seed(shared, await prepare(cms, stub), { ...options, photos: slow }), seed(shared, await prepare(cms, stub), { ...options, photos: slow })])
assert.ok(runs.some((r) => r.status === 'rejected'))
const n = await counts(shared)
assert.ok([JSON.stringify(EMPTY), JSON.stringify(FULL)].includes(JSON.stringify(n)), JSON.stringify(n))
assert.equal(files(shared), n.media * 4 + n.files)
const busy = await makeEnv()
await assert.rejects(seed(busy, prepared, { ...options, log: (l) => l.includes(`foto 10/${PHOTOS}`) && busy.CONTENT_DB.db.exec("INSERT INTO events (slug, title, starts_at, draft) VALUES ('baru', 'Baru', '2027-01-01', '{}')") }), /sudah berisi \(1 acara/)
assert.deepEqual([await counts(busy), files(busy)], [{ ...EMPTY, events: 1 }, 0])
check('two seeds at once never damage each other, and content made meanwhile in the dashboard stops the seed')

// leftovers of a seed that was cut off
const cut = await makeEnv()
await seed(cut, prepared, options)
await cut.CONTENT_DB.batch(['events', 'roles', 'projects', 'project_order', 'brands', 'materials', 'catalogue_order', 'pages'].map((t) => cut.CONTENT_DB.prepare(`DELETE FROM ${t}`)))
const again = await prepare(cms, stub)
await assert.rejects(seed(cut, again, options), /baru saja berjalan/)
cut.MEDIA_DB.db.exec("UPDATE media SET created_at = '2026-01-01T00:00:00.000Z'; UPDATE files SET created_at = '2026-01-01T00:00:00.000Z'")
assert.deepEqual(await seed(cut, again, options), FULL)
assert.equal(files(cut), STORED)
check('leftover photos of an interrupted seed are cleared by the next one, but not while it may still be running')

const incomplete = { ...cms, builtin: () => ({ ...source, events: source.events.map((e, i) => (i ? e : { ...e, title: { en: '', id: '' }, startsAt: 'besok' })), roles: source.roles.map((r) => ({ ...r, department: 'tidak-ada' })) }) }
await assert.rejects(prepare(incomplete, stub), (e) => /tidak ada yang ditulis/.test(e.message) && /Acara grand-opening-sajiwa: startsAt/.test(e.message) && /Lowongan showroom-admin: Departemen/.test(e.message))
check('content that would not publish stops the seed and every problem is listed')

// --- only the projects, next to content that is already there --------------------------------------------------------
const onlyP = await prepare(cms, stub, { only: 'projects' })
assert.deepEqual([onlyP.events.length, onlyP.roles.length, onlyP.projects.length, Object.keys(onlyP.pages), onlyP.photos.length], [0, 0, 20, ['projects'], 197])
const living = await makeEnv()
await seed(living, prepared, options)
await living.CONTENT_DB.batch(['projects', 'project_order'].map((t) => living.CONTENT_DB.prepare(`DELETE FROM ${t}`)))
living.CONTENT_DB.db.exec("DELETE FROM pages WHERE key = 'projects'; UPDATE events SET state = 'taken_down', draft = json_set(draft, '$.title.id', 'Diubah pemilik'), dirty = 1 WHERE id = 1")
const others = () => ['events', 'roles', 'pages'].map((t) => all(living.CONTENT_DB, `SELECT * FROM ${t}`).filter((r) => r.key !== 'projects'))
const [othersBefore, photosBefore, versionBefore] = [others(), all(living.MEDIA_DB, 'SELECT id FROM media').length, living.CONTENT_DB.db.prepare("SELECT value FROM meta WHERE key = 'version'").get().value]
assert.deepEqual(await seed(living, onlyP, options), { ...FULL, media: photosBefore + 197 })
assert.deepEqual(others(), othersBefore)
assert.notEqual(living.CONTENT_DB.db.prepare("SELECT value FROM meta WHERE key = 'version'").get().value, versionBefore)
const shown = await cms.readSnapshot(living)
assert.deepEqual(shown.projects.map((p) => p.slug), source.projects.map((p) => p.slug))
assert.deepEqual(shown.projectOrder, source.projectOrder)
await assert.rejects(seed(living, await prepare(cms, stub, { only: 'projects' }), options), /sudah berisi proyek/)
assert.deepEqual(others(), othersBefore)
check('--only=projects adds the projects, their order and page, touches nothing else, and refuses a second time')

const halfway = await makeEnv()
await seed(halfway, prepared, options)
await halfway.CONTENT_DB.batch(['projects', 'project_order'].map((t) => halfway.CONTENT_DB.prepare(`DELETE FROM ${t}`)))
halfway.CONTENT_DB.db.exec("DELETE FROM pages WHERE key = 'projects'; CREATE TRIGGER no_order BEFORE INSERT ON project_order BEGIN SELECT RAISE(ABORT, 'no order'); END")
const filesBefore = files(halfway)
await assert.rejects(seed(halfway, onlyP, options), /no order/)
assert.deepEqual(await counts(halfway), { ...FULL, projects: 0, pages: 6 })
assert.equal(files(halfway), filesBefore)
check('a failure while adding the projects removes only what this run wrote')

// --- only the brands and materials: what the live database gets ------------------------------------------------------
const onlyM = await prepare(cms, stub, { only: 'materials' })
assert.deepEqual([onlyM.projects.length, onlyM.projectOrder, onlyM.brands.length, onlyM.materials.length, Object.keys(onlyM.pages), onlyM.photos.length, onlyM.files.length], [0, {}, 5, 34, ['materials'], 109, 6])
const M_TABLES = ['brands', 'materials', 'catalogue_order']
const without = async () => {
  const e = await makeEnv()
  await seed(e, prepared, options)
  await e.CONTENT_DB.batch(M_TABLES.map((t) => e.CONTENT_DB.prepare(`DELETE FROM ${t}`)))
  e.CONTENT_DB.db.exec("DELETE FROM pages WHERE key = 'materials'")
  return e
}
const shop = await without()
const rest = () => ['events', 'roles', 'projects', 'project_order', 'pages'].map((t) => all(shop.CONTENT_DB, `SELECT * FROM ${t}`).filter((x) => x.key !== 'materials'))
const restBefore = rest()
assert.deepEqual(await seed(shop, onlyM, options), { ...FULL, media: PHOTOS + 109, files: PDFS * 2 })
assert.deepEqual(rest(), restBefore)
const read = await cms.readSnapshot(shop)
assert.deepEqual([read.brands.map((b) => b.slug), read.materials.map((m) => m.slug), read.projects.map((p) => p.brands)], [source.brands.map((b) => b.slug), source.materials.map((m) => m.slug), source.projects.map((p) => p.brands)])
await assert.rejects(seed(shop, await prepare(cms, stub, { only: 'materials' }), options), /sudah berisi brand, material/)
const wrong = await without()
wrong.CONTENT_DB.db.exec("CREATE TRIGGER no_order BEFORE INSERT ON catalogue_order BEGIN SELECT RAISE(ABORT, 'no order'); END")
const wrongBefore = files(wrong)
await assert.rejects(seed(wrong, onlyM, options), /no order/)
assert.deepEqual([await counts(wrong), files(wrong)], [{ ...FULL, brands: 0, materials: 0, pages: 6 }, wrongBefore])
check('--only=materials adds the brands, materials, order, page and PDFs, touches nothing else, refuses a second time, and cleans up after a failure')

// --- only the home and about pages and the contact details: what the live database gets --------------------------------
const NEW_PAGES = ['home', 'about', 'site']
const onlyPages = await prepare(cms, stub, { only: 'pages' })
const perPart = onlyPages.photos.length
assert.deepEqual([onlyPages.events.length, onlyPages.projects.length, onlyPages.brands.length, onlyPages.files.length, Object.keys(onlyPages.pages)], [0, 0, 0, 0, NEW_PAGES])
const older = async () => {
  const e = await makeEnv()
  await seed(e, prepared, options)
  e.CONTENT_DB.db.exec("DELETE FROM pages WHERE key IN ('home', 'about', 'site'); UPDATE pages SET draft = json_set(draft, '$.meta.title.id', 'Diubah pemilik'), dirty = 1 WHERE key = 'careers'")
  return e
}
const live7 = await older()
const kept = (e) => ['events', 'roles', 'projects', 'project_order', 'brands', 'materials', 'catalogue_order', 'pages'].map((t) => all(e.CONTENT_DB, `SELECT * FROM ${t}`).filter((r) => !NEW_PAGES.includes(r.key)))
const keptBefore = kept(live7)
assert.deepEqual(await seed(live7, onlyPages, options), { ...FULL, media: PHOTOS + perPart })
assert.deepEqual(kept(live7), keptBefore)
const now7 = await cms.readSnapshot(live7)
assert.deepEqual([now7.homePage.hero, now7.aboutPage.purpose, now7.site.contact], [source.homePage.hero, source.aboutPage.purpose, source.site.contact])
await assert.rejects(seed(live7, await prepare(cms, stub, { only: 'pages' }), options), /sudah berisi pengaturan Halaman Beranda/)
// one of the three is enough to refuse: it may have been filled in by hand
live7.CONTENT_DB.db.exec("DELETE FROM pages WHERE key IN ('home', 'about')")
await assert.rejects(seed(live7, onlyPages, options), /sudah berisi pengaturan/)
const torn = await older()
torn.CONTENT_DB.db.exec("CREATE TRIGGER no_site BEFORE INSERT ON pages WHEN NEW.key = 'site' BEGIN SELECT RAISE(ABORT, 'no site'); END")
const tornFiles = files(torn)
await assert.rejects(seed(torn, onlyPages, options), /no site/)
assert.deepEqual([await counts(torn), files(torn)], [{ ...FULL, pages: 4 }, tornFiles])
const unanswered = await older()
const send = unanswered.CONTENT_DB.batch.bind(unanswered.CONTENT_DB)
unanswered.CONTENT_DB.batch = async (s) => (await send(s), Promise.reject(new Error('Network connection lost')))
assert.equal((await seed(unanswered, onlyPages, options)).pages, 7)
check('--only=pages adds the three documents and their photos, touches nothing else, refuses a second time, cleans up after a failure, and keeps what did arrive')

// --- a real photo ---------------------------------------------------------------------------------------------------
const path = '/home/events/surfaces-in-light.webp'
const bytes = await publicPhotos.read(path)
const real = await publicPhotos.resize(bytes)
assert.match(real.color, /^#[0-9a-f]{6}$/)
assert.ok(real.w <= 1920 && real.h <= 1920)
const widths = real.variants.map((v) => v.w)
assert.deepEqual(widths, [...[640, 960, 1280, 1920].filter((w) => w < real.w), real.w])
assert.ok(real.variants.every((v) => Buffer.from(v.bytes).subarray(8, 12).toString() === 'WEBP'))
assert.match(photoId(path), /^surfaces-in-light-[0-9a-f]{8}$/)
check('a real photo is resized like an upload in the dashboard')

console.log(`\n${checks.length} checks passed`)
