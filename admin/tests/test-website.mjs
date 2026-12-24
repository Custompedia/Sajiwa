/* The website's side of the CMS (src/lib/cms): what the dashboard publishes is what the site reads, and nothing else. */
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { addUser, assignKeys, blankEvent, blankProject, blankRole, careersPageIssues, CENTER, client, eventIssues, eventsPageIssues, imageForm, makeEnv, projectIssues, projectsPageIssues, roleIssues, root, setupCache } from './harness.mjs'

const checks = []
const check = (name) => (checks.push(name), console.log('PASS', name))
const T = (en, id = en) => ({ en, id })

const dir = await mkdtemp(join(tmpdir(), 'sajiwa-website-tests-'))
const compiled = await build({
  stdin: {
    resolveDir: resolve(root, '..'),
    contents: `
      export { builtin } from './src/lib/cms/builtin.ts';
      export { photoIds, readMedia, readPreviewSnapshot, readSnapshot } from './src/lib/cms/read.ts';
      export { photoPosition, photoSrc } from './src/lib/cms/photo.ts';
      export { coverOf, projectCard, rowPhoto, videoOf } from './src/lib/projects.ts';
      export { PRODUCTS, brandId } from './src/lib/products.ts';
      export * as catalogue from './shared/catalogue.ts';
      export { default as en } from './src/i18n/dictionaries/en.json';
      export { default as id } from './src/i18n/dictionaries/id.json';
    `,
    loader: 'ts',
  },
  tsconfig: resolve(root, '../tsconfig.json'),
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
})
await writeFile(join(dir, 'cms.mjs'), compiled.outputFiles[0].contents)
/** A fresh copy of the module, so one test's in-memory snapshot cannot answer another's. */
let copies = 0
const isolate = () => import(`${pathToFileURL(join(dir, 'cms.mjs')).href}?n=${copies++}`)
const cms = await isolate()

/** console.error during `run`, instead of on screen. */
async function logged(run) {
  const original = console.error
  const lines = []
  console.error = (...args) => lines.push(args.map(String).join(' '))
  try {
    return { value: await run(), lines }
  } finally {
    console.error = original
  }
}

// --- built-in content ---------------------------------------------------------------------------------------------
const base = cms.builtin()
assert.equal(base.source, 'builtin')
assert.deepEqual([base.events.length, base.roles.length], [6, 5])
for (const e of base.events) assert.deepEqual(eventIssues(e), [], e.slug)
assert.deepEqual(careersPageIssues(base.careers), [])
assert.deepEqual(eventsPageIssues(base.eventsPage), [])
for (const r of base.roles) assert.deepEqual(roleIssues(r, base.careers), [], r.slug)
assert.deepEqual(assignKeys(base.careers), base.careers)
assert.equal(base.projects.length, 20)
for (const p of base.projects) assert.deepEqual(projectIssues(p), [], p.slug)
assert.deepEqual(projectsPageIssues(base.projectsPage), [])
check('the built-in content passes every publish checklist, in both languages')

const tour = base.events.find((e) => e.slug === 'arsitektour-sajiwa')
assert.deepEqual(tour.poster.focus, { x: 44, y: 50 })
assert.equal(tour.gallery.length, 12)
assert.equal(cms.photoSrc(tour.poster.id, {}), '/home/events/arsitektour-sajiwa-11.webp')
assert.equal(cms.photoPosition(tour.poster.focus), '44% 50%')
assert.equal(cms.photoPosition(CENTER), undefined)
const lib = cms.photoSrc('poster-abc', { 'poster-abc': { w: 1080, h: 1350, c: '#fff', s: [640, 960, 1080] } })
assert.deepEqual(lib, { src: '/media/poster-abc-1080.webp', srcSet: '/media/poster-abc-640.webp 640w, /media/poster-abc-960.webp 960w, /media/poster-abc-1080.webp 1080w', w: 1080, h: 1350 })
const none = await logged(async () => [cms.photoSrc('', {}), cms.photoSrc('gone-123', {})])
assert.ok(none.value.every((p) => p.src.startsWith('data:image/svg+xml')))
assert.equal(none.lines.length, 1) // a missing photo is worth a log line; a draft without one is not
check('photos: a file, a library photo with its widths, and a grey tile when there is none')

// --- projects: the lists shared with the dashboard, and what the pages make of a project ----------------------------
const { BRANDS, BRAND_NAME, MATERIALS, PROJECT_VIDEOS } = cms.catalogue
for (const d of [cms.en, cms.id]) {
  assert.deepEqual(d.brandList.items.map((b) => [cms.brandId(b.name), b.name]), BRANDS.map((b) => [b, BRAND_NAME[b]]))
  assert.deepEqual(Object.keys(d.projects.brands).sort(), [...BRANDS].sort())
}
assert.deepEqual(MATERIALS.map((m) => [m.slug, m.name]), cms.PRODUCTS.map((p, n) => [p.slug, cms.id.products.items[n].name]))
assert.deepEqual(base.projects.filter((p) => p.video).map((p) => p.slug).sort(), [...PROJECT_VIDEOS])
check('shared/catalogue.ts matches the website: brands, materials and videos')

const sun = base.projects.find((p) => p.slug === 'sun-seeker-house')
assert.equal(cms.coverOf(sun, {}).src, '/home/projects/sun-seeker-house/1.webp')
assert.equal(cms.coverOf(sun, {}, 'smartwood').src, '/home/projects/sun-seeker-house/9.webp')
assert.equal(cms.coverOf({ ...sun, photos: sun.photos.slice(0, 2) }, {}, 'smartwood').src, '/home/projects/sun-seeker-house/1.webp') // the chosen photo was taken out
assert.ok(cms.coverOf(blankProject(), {}).src.src.startsWith('data:'))
const label = cms.id.pages.projects.detail.photoAlt
assert.equal(cms.rowPhoto({ id: sun.photos[2].id, alt: T('') }, 2, 'Sun Seeker House', 'id', {}, label).alt, 'Foto 3, Sun Seeker House')
assert.equal(cms.rowPhoto(sun.photos[2], 2, 'Sun Seeker House', 'id', {}, label).alt, sun.photos[2].alt.id)
const bar = base.projects.find((p) => p.slug === 'the-concierge-bar')
assert.ok(cms.videoOf(bar))
assert.equal(cms.videoOf({ ...bar, video: false }), undefined)
assert.equal(cms.videoOf({ ...sun, video: true }), undefined) // there is no file for it
check('a project: its cover per brand, automatic alt texts, and a video only where there is one and it is on')

// --- reading what the dashboard published ---------------------------------------------------------------------------
const cacheEntries = setupCache()
const env = await makeEnv()
await addUser(env, { username: 'sajiwa', password: 'rahasia-123' })
const admin = client(env)
assert.equal((await admin.login('sajiwa', 'rahasia-123')).status, 200)
const hit = async (method, path, body, status = 200) => {
  const r = await admin.request(method, path, body)
  assert.equal(r.status, status, `${method} ${path}: ${JSON.stringify(r.data)}`)
  return r.data
}
const pending = []
const options = { cache: globalThis.caches.default, waitUntil: (p) => pending.push(p) }
const read = async (from = cms) => {
  const snapshot = await from.readSnapshot(env, options)
  await Promise.all(pending.splice(0))
  return snapshot
}
const cached = () => [...cacheEntries.keys()].filter((k) => k.includes('/live?')).length

const empty = await read()
assert.equal(empty.source, 'cms')
assert.deepEqual([empty.events, empty.roles, empty.projects, empty.projectOrder], [[], [], [], {}])
assert.deepEqual(empty.projectsPage, base.projectsPage)
assert.deepEqual(empty.careers, base.careers)
assert.deepEqual(empty.eventsPage, base.eventsPage)
check('an empty CMS has no events or roles; pages never published keep the built-in text')

const photo = (await hit('POST', '/api/media', imageForm('poster.jpg'), 201)).id
const event = { ...tour, slug: 'bincang-material', title: T('Material Talk', 'Bincang Material'), poster: { id: photo, alt: T('Poster'), focus: CENTER }, gallery: [] }
const { id } = await hit('POST', '/api/events', { content: event }, 201)
assert.deepEqual((await read()).events, [])
check('a draft never reaches the website')

await hit('POST', `/api/events/${id}/publish`)
let live = await read()
assert.deepEqual(live.events.map((e) => e.title.id), ['Bincang Material'])
assert.deepEqual(live.media[photo], { w: 640, h: 800, c: '#9f5738', s: [640] })
check('Publish shows on the next visit, with its photo')

await hit('PUT', `/api/events/${id}`, { content: { ...event, title: T('Changed', 'Diubah'), startsAt: '2030-01-01T10:00:00+07:00' } })
const row = env.CONTENT_DB.db.prepare('SELECT title, starts_at FROM events WHERE id = ?').get(id)
assert.equal(row.title, 'Diubah')
for (const from of [cms, await isolate()]) {
  live = await read(from)
  assert.equal(live.events[0].title.id, 'Bincang Material')
  assert.equal(live.events[0].startsAt, tour.startsAt)
}
await hit('POST', `/api/events/${id}/publish`)
assert.equal((await read()).events[0].title.id, 'Diubah')
check('editing something live changes nothing until "Publish perubahan"')

// a second isolate answers from the edge cache: only meta.version is read
const spy = { statements: [], prepare(sql) { return (this.statements.push(sql), env.CONTENT_DB.prepare(sql)) } }
const other = await isolate()
const fromCache = await other.readSnapshot({ CONTENT_DB: spy, MEDIA_DB: env.MEDIA_DB }, options)
assert.equal(fromCache.events[0].title.id, 'Diubah')
assert.equal(spy.statements.length, 1)
assert.match(spy.statements[0], /meta/)
await other.readSnapshot({ CONTENT_DB: spy, MEDIA_DB: env.MEDIA_DB }, options)
assert.equal(spy.statements.length, 2)
const before = cached()
await hit('POST', `/api/events/${id}/takedown`)
assert.deepEqual((await read(other)).events, [])
assert.equal(cached(), before + 1)
check('one small read per visit while nothing changed; Turunkan is a new version and empties the list')

await hit('POST', `/api/events/${id}/publish`)
assert.equal((await read()).events.length, 1)
await hit('POST', `/api/events/${id}/trash`)
assert.deepEqual((await read()).events, [])
await hit('POST', `/api/events/${id}/restore`)
assert.deepEqual((await read()).events, [])
check('Trash takes it off the website, and Pulihkan does not put it back')

// --- preview --------------------------------------------------------------------------------------------------------
await hit('POST', `/api/events/${id}/publish`)
live = await read()
await hit('PUT', `/api/events/${id}`, { content: { ...event, title: T('Draft', 'Rancangan') } })
const pv = await hit('POST', `/api/events/${id}/preview`, { lang: 'id' })
const keys = cached()
const preview = await cms.readPreviewSnapshot(env, pv.token, live)
assert.deepEqual([preview.kind, preview.ref], ['event', 'bincang-material'])
assert.deepEqual(preview.snapshot.events.map((e) => e.title.id), ['Rancangan'])
assert.ok(preview.snapshot.media[photo])
assert.equal(live.events[0].title.id, 'Diubah')
assert.equal((await read()).events[0].title.id, 'Diubah')
assert.equal(cached(), keys)
check('a preview shows the draft in place of the live copy, and leaves the live copy and the cache alone')

const newPhoto = (await hit('POST', '/api/media', imageForm('baru.jpg'), 201)).id
const { id: fresh } = await hit('POST', '/api/events', { content: { ...blankEvent(), slug: 'acara-baru', title: T('', 'Acara Baru'), poster: { id: newPhoto, alt: T(''), focus: CENTER } } }, 201)
const unfinished = await cms.readPreviewSnapshot(env, (await hit('POST', `/api/events/${fresh}/preview`, {})).token, live)
assert.equal(unfinished.snapshot.events.length, 2)
assert.ok(unfinished.snapshot.media[newPhoto])
const { id: roleId } = await hit('POST', '/api/roles', { content: { ...blankRole(), slug: 'kurator', title: T('', 'Kurator') } }, 201)
const rolePreview = await cms.readPreviewSnapshot(env, (await hit('POST', `/api/roles/${roleId}/preview`, {})).token, live)
assert.deepEqual([rolePreview.kind, rolePreview.snapshot.roles.map((r) => r.slug)], ['role', ['kurator']])
await hit('PUT', '/api/pages/careers', { content: { ...base.careers, hero: { ...base.careers.hero, title: T('Preview title'), photo: { ...base.careers.hero.photo, id: photo } }, benefits: { ...base.careers.benefits, photo: { ...base.careers.benefits.photo, id: photo } } } })
const pagePreview = await cms.readPreviewSnapshot(env, (await hit('POST', '/api/pages/careers/preview', {})).token, live)
assert.equal(pagePreview.snapshot.careers.hero.title.en, 'Preview title')
assert.deepEqual(pagePreview.snapshot.eventsPage, live.eventsPage)
check('previews of an unfinished new event, a role and page settings')

env.CONTENT_DB.db.prepare('UPDATE previews SET expires_at = ? WHERE token = ?').run('2020-01-01T00:00:00.000Z', pv.token)
for (const token of [pv.token, 'x'.repeat(43), '', "' OR 1=1 --"]) assert.equal(await cms.readPreviewSnapshot(env, token, live), null)
assert.equal(await cms.readPreviewSnapshot(null, pv.token, live), null)
check('an expired, unknown or malformed preview link gives nothing')

// --- projects from the dashboard --------------------------------------------------------------------------------------
const pic = { id: photo, alt: T('Cover', 'Sampul'), focus: CENTER }
const make = async (slug, brands, publish = true) => {
  const { id } = await hit('POST', '/api/projects', { content: { ...blankProject(), slug, brands, title: T(slug), scope: T('s'), text: T('t'), photos: [pic] } }, 201)
  if (publish) await hit('POST', `/api/projects/${id}/publish`)
  return id
}
const a = await make('a', ['astral'])
const b = await make('b', ['smartwood', 'astral'])
const hidden = await make('hidden', ['astral'], false)
const slugsOf = (s) => s.projects.map((p) => p.slug)
assert.deepEqual(slugsOf(await read()), ['a', 'b'])
await hit('PUT', '/api/projects/order', { brand: 'astral', ids: [hidden, b, a] })
const ordered = await read()
assert.deepEqual(slugsOf(ordered), ['b', 'a'])
assert.deepEqual(ordered.projectOrder, { astral: ['b', 'a'] })
check('projects: only the published ones, in the order set per brand as soon as it is saved')

const draftView = await cms.readPreviewSnapshot(env, (await hit('POST', `/api/projects/${hidden}/preview`, {})).token, ordered)
assert.deepEqual([draftView.kind, draftView.ref, slugsOf(draftView.snapshot)], ['project', 'hidden', ['b', 'a', 'hidden']])
await hit('PUT', '/api/pages/projects', { content: { ...base.projectsPage, hero: { ...base.projectsPage.hero, title: T('Draft hero'), photo: pic }, brands: { ...base.projectsPage.brands, astral: { line: T('x'), more: [] } } } })
const pageDraft = await cms.readPreviewSnapshot(env, (await hit('POST', '/api/pages/projects/preview', {})).token, ordered)
assert.equal(pageDraft.snapshot.projectsPage.hero.title.en, 'Draft hero')
assert.deepEqual(pageDraft.snapshot.eventsPage, ordered.eventsPage)
assert.deepEqual((await read()).projectsPage, base.projectsPage)
check('previews of a new project and of the projects page settings')

// a row from an older release lacks newer fields; a brand or piece no longer in the code is left out
env.CONTENT_DB.db.prepare('UPDATE projects SET published = ? WHERE id = ?').run(JSON.stringify({ slug: 'a', title: T('A'), brands: ['astral', 'lama'], products: ['water-heaters', 'lama'], photos: [{ id: photo, alt: T('x') }] }), a)
env.CONTENT_DB.db.exec("UPDATE meta SET value = 'lama' WHERE key = 'version'")
const older = (await read()).projects.find((p) => p.slug === 'a')
assert.deepEqual(older, { ...blankProject(), slug: 'a', title: T('A'), brands: ['astral'], products: ['water-heaters'], photos: [{ id: photo, alt: T('x'), focus: CENTER }] })
check('an older or partly outdated project is completed, not dropped')

// --- when something is wrong ----------------------------------------------------------------------------------------
assert.equal(env.CONTENT_DB.db.prepare("SELECT COUNT(*) AS n FROM events WHERE state = 'published'").get().n, 1)
const down = { prepare: () => ({ first: async () => { throw new Error('D1 is down') }, all: async () => { throw new Error('D1 is down') } }) }
const stuck = { prepare: () => ({ first: () => new Promise(() => {}) }) }
for (const db of [null, {}, { CONTENT_DB: down, MEDIA_DB: down }, { CONTENT_DB: stuck, MEDIA_DB: stuck }]) {
  const { value, lines } = await logged(async () => (await isolate()).readSnapshot(db, { timeout: 50 }))
  assert.equal(value.source, 'builtin')
  assert.deepEqual(value.events, base.events)
  assert.equal(lines.length, 1)
  assert.match(lines[0], /database not readable/)
  assert.equal(value.outage, db?.CONTENT_DB ? true : undefined)
}
check('no binding, a failing or a silent database: the built-in content, and a line in the log')

const seen = await isolate()
await read(seen)
let asked = 0
const failing = { prepare: () => (asked++, down.prepare()) }
const dark = { CONTENT_DB: failing, MEDIA_DB: failing }
const outage = await logged(async () => [await seen.readSnapshot(dark, options), await seen.readSnapshot(dark, options), await (await isolate()).readSnapshot(dark, options)])
for (const s of outage.value) assert.deepEqual([s.outage, s.source, s.events.map((e) => e.slug)], [true, 'cms', ['bincang-material']])
assert.equal(asked, 2) // once per isolate: the second visit does not wait for the database again
assert.equal(outage.lines.length, 2)
check('during an outage the site keeps the last content it read, in a new isolate too, and does not ask on every visit')

const noCache = { match: async () => { throw new Error('cache') }, put: async () => { throw new Error('cache') } }
assert.equal((await (await isolate()).readSnapshot(env, { cache: noCache })).source, 'cms')
env.CONTENT_DB.db.prepare("INSERT INTO events (slug, state, title, starts_at, draft, published) VALUES ('rusak', 'published', 'Rusak', '2026-01-01', '{}', '{oops')").run()
const broken = await logged(async () => (await isolate()).readSnapshot(env))
assert.deepEqual(broken.value.events.map((e) => e.slug), ['bincang-material'])
assert.match(broken.lines[0], /event rusak/)
// rows published before a field existed
const old = { ...event, slug: 'lama', sessions: [{ name: 'Sesi', startsAt: event.startsAt, endsAt: event.startsAt }] }
delete old.gallery
delete old.venue
const put = (slug, doc) => env.CONTENT_DB.db.prepare("INSERT INTO events (slug, state, title, starts_at, draft, published) VALUES (?, 'published', 'x', '2026-01-01', '{}', ?)").run(slug, JSON.stringify(doc))
put('lama', old)
put('kosong', {})
const { meta, hero, ...rest } = base.careers
env.CONTENT_DB.db.prepare("INSERT INTO pages (key, draft, published) VALUES ('careers', '{}', ?1) ON CONFLICT(key) DO UPDATE SET published = ?1").run(JSON.stringify({ ...rest, hero: { title: T('Mine') } }))
const partial = await logged(async () => (await isolate()).readSnapshot(env))
const lama = partial.value.events.find((e) => e.slug === 'lama')
assert.deepEqual([lama.gallery, lama.venue.name, lama.sessions[0].speakers, lama.sessions[0].format], [[], 'SAJIWA', [], 'offline'])
assert.ok(!partial.value.events.some((e) => !e.slug))
assert.equal(partial.lines.length, 2)
assert.deepEqual([partial.value.careers.hero.title.en, partial.value.careers.hero.cta, partial.value.careers.meta], ['Mine', hero.cta, meta])
assert.deepEqual(partial.value.careers.values, base.careers.values)
check('content published before a field existed is completed, and an unusable record is left out')

check('a failing cache does not matter, and one broken row is skipped, not the page')

const many = Array.from({ length: 205 }, (_, i) => `foto-${i}`)
const insert = env.MEDIA_DB.db.prepare("INSERT INTO media (id, filename, w, h, color, sizes) VALUES (?, 'f.jpg', 640, 480, '#000000', '[640]')")
for (const m of many) insert.run(m)
assert.equal(Object.keys(await cms.readMedia(env.MEDIA_DB, [...many, '/home/x.webp'])).length, 205)
check('more photos than one D1 statement can take')

await rm(dir, { recursive: true, force: true })
console.log(`\n${checks.length} checks passed`)
