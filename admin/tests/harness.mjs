/** Run the real Worker handlers against disposable SQLite databases and in-memory buckets (never .wrangler, never production). */
import { tmpdir } from 'node:os'
import { DatabaseSync } from 'node:sqlite'
import { build } from 'esbuild'
import { readFile, writeFile, readdir, mkdtemp, rm } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'

export const root = fileURLToPath(new URL('../', import.meta.url))
const directory = await mkdtemp(join(tmpdir(), 'sajiwa-cms-tests-'))
const compiled = await build({
  stdin: {
    resolveDir: root,
    contents: `
      export { default as worker } from './worker/index.ts';
      export { cleanupMedia } from './worker/media.ts';
      export { pruneAuth } from './worker/auth.ts';
      export { hashPassword } from './worker/crypto.ts';
      export { insertUserSql } from './worker/accounts.ts';
      export { assignGroupKeys, assignKeys, blankAboutPage, blankBrand, blankCareersPage, blankEvent, blankEventsPage, blankHomePage, blankMaterial, blankMaterialsPage, blankProject, blankProjectsPage, blankRole, blankSiteSettings, CENTER, inBrandOrder, inSiteOrder } from '../shared/content.ts';
      export { aboutPageIssues, brandIssues, careersPageIssues, eventIssues, eventsPageIssues, homePageIssues, issuesMessage, issueText, materialIssues, materialsPageIssues, projectIssues, projectsPageIssues, roleIssues, siteSettingsIssues } from '../shared/checklist.ts';
    `,
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
})
const modulePath = join(directory, 'worker.mjs')
await writeFile(modulePath, compiled.outputFiles[0].contents)
export const {
  worker,
  cleanupMedia,
  pruneAuth,
  hashPassword,
  insertUserSql,
  assignGroupKeys,
  assignKeys,
  blankAboutPage,
  blankBrand,
  blankCareersPage,
  blankEvent,
  blankEventsPage,
  blankHomePage,
  blankMaterial,
  blankMaterialsPage,
  blankProject,
  blankProjectsPage,
  blankRole,
  blankSiteSettings,
  CENTER,
  inBrandOrder,
  inSiteOrder,
  aboutPageIssues,
  brandIssues,
  careersPageIssues,
  eventIssues,
  eventsPageIssues,
  homePageIssues,
  issuesMessage,
  issueText,
  materialIssues,
  materialsPageIssues,
  projectIssues,
  projectsPageIssues,
  roleIssues,
  siteSettingsIssues,
} = await import(pathToFileURL(modulePath).href)
await rm(directory, { recursive: true, force: true })

class TestD1 {
  constructor() {
    this.db = new DatabaseSync(':memory:')
  }
  prepare(sql) {
    const make = (values) => ({
      bind: (...next) => make(next),
      first: async (column) => {
        const row = this.db.prepare(sql).get(...values) ?? null
        return row && column ? row[column] : row
      },
      all: async () => ({ results: this.db.prepare(sql).all(...values), success: true, meta: {} }),
      run: async () => {
        const statement = this.db.prepare(sql)
        if (statement.columns().length) return { results: statement.all(...values), success: true, meta: { size_after: 0 } }
        const result = statement.run(...values)
        return { results: [], success: true, meta: { changes: Number(result.changes), last_row_id: Number(result.lastInsertRowid), size_after: 0 } }
      },
    })
    return make([])
  }
  // D1 batches are atomic: keep that contract so rollback checks mean something
  async batch(statements) {
    this.db.exec('BEGIN')
    try {
      const results = []
      for (const statement of statements) results.push(await statement.run())
      this.db.exec('COMMIT')
      return results
    } catch (error) {
      this.db.exec('ROLLBACK')
      throw error
    }
  }
}

class TestBucket {
  constructor() {
    this.objects = new Map()
  }
  async put(key, value, options) {
    this.objects.set(key, { bytes: new Uint8Array(await new Response(value).arrayBuffer()), options })
  }
  async get(key) {
    const item = this.objects.get(key)
    return item ? { body: item.bytes, httpEtag: '"fixture"' } : null
  }
  async delete(keys) {
    for (const key of Array.isArray(keys) ? keys : [keys]) this.objects.delete(key)
  }
}

export async function makeEnv() {
  const env = {
    AUTH_DB: new TestD1(),
    CONTENT_DB: new TestD1(),
    MEDIA_DB: new TestD1(),
    MEDIA: new TestBucket(),
    ORIGINALS: new TestBucket(),
    PUBLIC_SITE_URL: 'http://127.0.0.1:3999',
    ASSETS: { fetch: async () => new Response('asset', { status: 404 }) },
  }
  for (const [binding, sub] of [['AUTH_DB', 'auth'], ['CONTENT_DB', 'content'], ['MEDIA_DB', 'media']]) {
    const dir = resolve(root, 'migrations', sub)
    for (const file of (await readdir(dir)).filter((n) => n.endsWith('.sql')).sort()) env[binding].db.exec(await readFile(resolve(dir, file), 'utf8'))
  }
  return env
}

/** An account straight into the database, the way scripts/create-admin.mts makes one. */
export async function addUser(env, { username, name = username, role = 'admin', password }) {
  const pw = await hashPassword(password)
  env.AUTH_DB.db.exec(insertUserSql({ username, name, role, hash: pw.hash, salt: pw.salt, iter: pw.iter }))
  return env.AUTH_DB.db.prepare('SELECT id FROM users WHERE username = ?').get(username).id
}

export function setupCache() {
  const entries = new Map()
  const key = (request) => (typeof request === 'string' ? request : request.url)
  globalThis.caches = {
    default: {
      match: async (request) => entries.get(key(request))?.clone(),
      put: async (request, response) => {
        entries.set(key(request), response.clone())
        await response.arrayBuffer()
      },
      delete: async (request) => entries.delete(key(request)),
    },
  }
  return entries
}

export function client(env) {
  let cookie = ''
  const pending = []
  const ctx = { waitUntil: (promise) => pending.push(promise), passThroughOnException() {} }
  return {
    ctx,
    async request(method, path, body, { auth = true, header = true } = {}) {
      const headers = { ...(header ? { 'x-requested-with': 'sajiwa-admin' } : {}), ...(auth && cookie ? { cookie } : {}) }
      if (body !== undefined && !(body instanceof FormData)) headers['content-type'] = 'application/json'
      const request = new Request('http://localhost' + path, {
        method,
        headers,
        body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
      })
      const response = await worker.fetch(request, env, ctx)
      const replacement = response.headers.get('set-cookie')
      if (replacement && auth) cookie = replacement.split(';')[0]
      let data
      try {
        data = await response.clone().json()
      } catch {
        data = await response.clone().text()
      }
      await Promise.allSettled(pending.splice(0))
      return { status: response.status, data, res: response }
    },
    login(username, password) {
      return this.request('POST', '/api/auth/login', { username, password })
    },
  }
}

/** A tiny upload as the dashboard sends it (meta + one 640px WebP + the original). */
export function imageForm(filename = 'poster.jpg', meta = {}, widths = [640]) {
  const form = new FormData()
  form.append('meta', typeof meta === 'string' ? meta : JSON.stringify({ filename, w: 640, h: 800, color: '#9f5738', sizes: [640], ...meta }))
  for (const w of widths) form.append(`w${w}`, new File([new Uint8Array([82, 73, 70, 70])], `${w}.webp`, { type: 'image/webp' }))
  form.append('original', new File([new Uint8Array([255, 216, 255])], filename, { type: 'image/jpeg' }))
  return form
}

/** Every empty text of a draft filled in both languages: a complete record without spelling out each field. */
export const fillTx = (v) => {
  if (Array.isArray(v)) return v.map(fillTx)
  if (v && typeof v === 'object') {
    const keys = Object.keys(v)
    if (keys.length === 2 && 'en' in v && 'id' in v) return { en: v.en || 'Isi EN', id: v.id || 'Isi ID' }
    return Object.fromEntries(keys.map((k) => [k, fillTx(v[k])]))
  }
  return v
}

/** A PDF as the dashboard sends it. */
export function pdfForm(filename = 'katalog.pdf', text = '%PDF-1.7 isi') {
  const form = new FormData()
  form.append('file', new File([text], filename, { type: 'application/pdf' }))
  return form
}

/** Complete Brands & Materials settings with two groups. */
export function materialsPageFull() {
  const p = fillTx(blankMaterialsPage())
  const say = (tag) => ({ en: `About ${tag}`, id: `Tentang ${tag}` })
  const { catalogue } = p.messages
  const groups = [{ key: 'aluminium', label: { en: 'Aluminium', id: 'Aluminium' } }, { key: 'wood', label: { en: 'Wood', id: 'Kayu' } }]
  return { ...p, groups, messages: { catalogue, product: say('{product}'), sample: say('{product}'), visit: say('{product}'), brand: say('{brand}'), brandCatalogue: say('{brand}') } }
}
export const fullBrand = (slug, photo, extra = {}) => ({ ...fillTx(blankBrand()), slug, name: slug, group: 'aluminium', photo: { id: photo, alt: { en: '', id: '' }, focus: { ...CENTER } }, ...extra })
export const fullMaterial = (slug, photo, extra = {}) => ({ ...fillTx(blankMaterial()), slug, title: { en: slug, id: slug }, group: 'aluminium', photos: [{ id: photo, alt: { en: 'Cover', id: 'Sampul' }, focus: { ...CENTER } }], ...extra })

/** Complete settings of the home page, the about page and Kontak & Footer, every photo of them `photo`. */
const withPhotos = (v, photo) => {
  if (Array.isArray(v)) return v.map((x) => withPhotos(x, photo))
  if (!v || typeof v !== 'object') return v
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'id' && 'alt' in v ? photo : withPhotos(x, photo)]))
}
export function homePageFull(photo) {
  const p = fillTx(blankHomePage())
  const item = { title: { en: 'Trust', id: 'Percaya' }, text: { en: 'Text', id: 'Teks' } }
  const stop = { label: { en: 'Atrium', id: 'Atrium' }, photo: { id: '', alt: { en: '', id: '' }, focus: { ...CENTER } } }
  return withPhotos({ ...p, around: { ...p.around, places: p.around.places.map((_, i) => `Tempat ${i + 1}`) }, values: { ...p.values, items: [item] }, walkthrough: { ...p.walkthrough, stops: [stop] } }, photo)
}
export const aboutPageFull = (photo) => withPhotos(fillTx(blankAboutPage()), photo)
export const siteSettingsFull = (photo) =>
  withPhotos({ ...fillTx(blankSiteSettings()), contact: { whatsapp: '0811-2526-3333', instagram: 'bysajiwa', maps: 'https://maps.example/sajiwa', street: 'Jalan Puri', city: 'Semarang', region: 'Jawa Tengah' } }, photo)
