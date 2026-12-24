# Admin CMS Sajiwa — Rencana 1: Fondasi admin

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membuat dashboard admin `sajiwa-admin` yang bisa dijalankan di laptop. Isinya login, pengguna, profil, Media, sidebar, dan skema database lengkap, dibangun dari admin Kadanglabo. Modul konten menyusul di Rencana 2.

**Architecture:** Folder baru `admin/` di repo Sajiwa berisi Worker Cloudflare (Hono API + SPA React/Vite dengan UI Kumo), hasil adaptasi dari `D:\Project\Custompedia\Kadanglabo\admin`. Folder `shared/` berisi tipe dan penyaji foto yang nanti juga dipakai website. Ada tiga D1 (`sajiwa-auth`, `sajiwa-content`, `sajiwa-media`) dan dua R2. State lokal ada di `.wrangler/state` di root repo, supaya website bisa memakai database lokal yang sama di Rencana 3.

**Tech Stack:** Cloudflare Workers, D1, R2, Hono 4, Zod 4, React 19, React Router 8, Vite 8 + `@cloudflare/vite-plugin`, `@cloudflare/kumo`, Tailwind v4, Phosphor icons. Uji otomatis memakai `node:sqlite` dan esbuild.

**Spec:** `docs/superpowers/specs/2026-12-21-admin-cms-design.md`

**Urutan rencana:**
- Rencana 1 (dokumen ini): fondasi admin.
- Rencana 2: modul Events, Lowongan, dan Pengaturan Halaman (API + editor + publish + preview).
- Rencana 3: website membaca CMS, ditambah seed.
- Rencana 4: pemasangan di Cloudflare.

**Aturan repo:**
- Pemilik repo yang melakukan commit dan push sendiri. Jangan jalankan `git commit` atau `git push`. Setiap tugas diakhiri dengan *checkpoint*: tunjukkan `git status --short` lalu lanjut.
- Perintah shell dijalankan dari root repo `D:\Project\Custompedia\Sajiwa` (Git Bash), kecuali disebutkan lain.
- Sumber yang disalin selalu dari `K=/d/Project/Custompedia/Kadanglabo/admin`.
- Teks UI admin dalam bahasa Indonesia, sama seperti Kadanglabo.

---

## Struktur file

```
admin/
  package.json, package-lock.json   dependency admin (salinan Kadanglabo, dipangkas)
  wrangler.jsonc                    Worker sajiwa-admin: D1 ×3, R2 ×2, cron mingguan
  vite.config.ts                    dev di port 5174, state lokal di ../.wrangler/state
  tsconfig*.json, index.html, .gitignore, .node-version
  public/                           favicon, logo SAJIWA, foto login, _headers
  migrations/auth/0001_init.sql     users, sessions, login_failures
  migrations/content/0001_init.sql  events, roles, pages, meta, previews
  migrations/media/0001_init.sql    media
  worker/
    index.ts      routing: /api/* (Hono), /media/* (foto), sisanya aset SPA; cron mingguan
    env.ts        binding dan tipe sesi
    crypto.ts     PBKDF2, token sesi (salinan)
    accounts.ts   aturan username + SQL akun untuk skrip create-admin
    validate.ts   skema username/password/peran + pesan error
    auth.ts       login, logout, sesi, ganti password, profil (tanpa akun bawaan)
    users.ts      kelola pengguna khusus admin (salinan)
    media.ts      upload/daftar/hapus foto, pemakaian foto, pembersihan mingguan
    storage.ts    angka ringkasan: ukuran database/bucket, jumlah acara/lowongan per status
  scripts/create-admin.mts          membuat akun Admin pertama (lokal atau --remote)
  tests/harness.mjs                 menjalankan Worker asli di SQLite memori + bucket memori
  tests/test-foundation.mjs         uji fondasi
  src/                              dashboard (lihat Tugas 7–8)
  README.md
shared/
  content.ts    Lang, Tx, RecordState, MediaMeta
  media.ts      serveMedia(): /media/{id}-{w}.webp dari R2, cache permanen
tsconfig.json, eslint.config.mjs    (root) abaikan admin/ dan shared/ untuk sementara
```

---

### Tugas 1: Kerangka paket `admin/`

**Files:**
- Create: `admin/package.json`, `admin/package-lock.json` (dibuat npm), `admin/tsconfig.json`, `admin/tsconfig.app.json`, `admin/tsconfig.worker.json`, `admin/index.html`, `admin/.gitignore`, `admin/.node-version`, `admin/vite.config.ts`, `admin/public/*`
- Modify: `tsconfig.json` (root), `eslint.config.mjs` (root)

- [ ] **Step 1: Salin file konfigurasi dari Kadanglabo**

```bash
K=/d/Project/Custompedia/Kadanglabo/admin
mkdir -p admin/public/brand
cp $K/package.json $K/package-lock.json $K/tsconfig.json $K/.gitignore $K/.node-version admin/
cp public/icon.svg admin/public/favicon.svg
cp public/brand/logogram.svg public/brand/logotype.svg admin/public/brand/
cp public/home/showroom/lounge-table-1080w.webp admin/public/login-1080.webp
cp public/home/showroom/lounge-table-1600w.webp admin/public/login-1600.webp
```

- [ ] **Step 2: Sesuaikan `admin/package.json`**

Tulis ulang `admin/package.json` seperti ini. Versi dependency sama dengan Kadanglabo. Dependency Tiptap dihapus karena tidak ada rich text. `esbuild` ditambahkan untuk uji.

```json
{
  "name": "sajiwa-admin",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "deploy": "npm run build && wrangler deploy",
    "test": "node tests/test-foundation.mjs",
    "create-admin": "node scripts/create-admin.mts",
    "db:migrate:local": "wrangler d1 migrations apply sajiwa-auth --local --persist-to ../.wrangler/state && wrangler d1 migrations apply sajiwa-content --local --persist-to ../.wrangler/state && wrangler d1 migrations apply sajiwa-media --local --persist-to ../.wrangler/state",
    "db:migrate:remote": "wrangler d1 migrations apply sajiwa-auth --remote && wrangler d1 migrations apply sajiwa-content --remote && wrangler d1 migrations apply sajiwa-media --remote"
  },
  "dependencies": {
    "@cloudflare/kumo": "^2.18.0",
    "@dnd-kit/core": "^6.3.1",
    "@dnd-kit/sortable": "^10.0.0",
    "@dnd-kit/utilities": "^3.2.2",
    "@fontsource-variable/inter": "^5.3.0",
    "@phosphor-icons/react": "^2.1.10",
    "hono": "^4.13.18",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-router": "^8.5.1",
    "zod": "^4.6.7"
  },
  "devDependencies": {
    "@cloudflare/vite-plugin": "^1.69.0",
    "@cloudflare/workers-types": "^5.20261112.1",
    "@tailwindcss/vite": "^4.3.5",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.3.0",
    "esbuild": ">=0.25.0",
    "tailwindcss": "^4.3.5",
    "typescript": "^7.0.2",
    "vite": "^8.3.8",
    "wrangler": "^4.169.1"
  }
}
```

- [ ] **Step 3: Tulis `admin/tsconfig.app.json` dan `admin/tsconfig.worker.json`**

`admin/tsconfig.app.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "verbatimModuleSyntax": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "types": ["vite/client"]
  },
  "include": ["src", "../shared/content.ts"]
}
```

`admin/tsconfig.worker.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "verbatimModuleSyntax": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "types": ["@cloudflare/workers-types"]
  },
  "include": ["worker", "../shared"]
}
```

(`admin/tsconfig.json` hasil salinan sudah merujuk ke kedua file ini.)

- [ ] **Step 4: Tulis `admin/index.html`**

```html
<!doctype html>
<html lang="id" data-mode="light">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover, interactive-widget=resizes-content" />
    <meta name="robots" content="noindex, nofollow" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>SAJIWA Admin</title>
  </head>
  <body>
    <div id="root" class="isolate"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 5: Tulis `admin/public/_headers`**

```
/assets/*
  Cache-Control: public, max-age=31536000, immutable

/brand/*
  Cache-Control: public, max-age=604800

/login-*
  Cache-Control: public, max-age=604800
```

- [ ] **Step 6: Pasang dependency, lalu cek nama opsi state lokal di plugin Vite Cloudflare**

```bash
cd admin && npm install && grep -n "persistState" node_modules/@cloudflare/vite-plugin/dist/*.d.*ts | head
```
Expected: npm selesai tanpa error, dan grep menampilkan opsi `persistState?: boolean | { path: string }`. Kalau namanya berbeda, pakai nama yang tercetak di Step 7.

- [ ] **Step 7: Tulis `admin/vite.config.ts`**

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cloudflare } from '@cloudflare/vite-plugin'

/** Fixed, so the website's preview links and the README agree; fails loudly when taken. */
export const ADMIN_DEV_PORT = 5174

// `npm run dev` runs the dashboard and its Worker together. Local D1 and R2 live in the repo root's
// .wrangler/state, shared with the website's `npm run dev` (and with `npm run db:migrate:local`, --persist-to).
export default defineConfig({
  plugins: [react(), tailwindcss(), cloudflare({ persistState: { path: '../.wrangler/state' } })],
  server: { port: ADMIN_DEV_PORT, strictPort: true },
})
```

- [ ] **Step 8: Pisahkan `admin/` dan `shared/` dari type-check dan lint website (sementara)**

Di `tsconfig.json` root, ubah `exclude`:
```json
  "exclude": [
    "node_modules",
    ".open-next",
    ".wrangler",
    "admin",
    "shared"
  ]
```
(`shared` dimasukkan kembali di Rencana 3, bersama tipe Cloudflare untuk website.)

Di `eslint.config.mjs` root, tambahkan ke `globalIgnores([...])` setelah `".wrangler/**",`:
```js
    "admin/**", // the CMS dashboard: its own package, type-checked by `npm run build` in admin/
    "shared/**", // CMS code shared by the dashboard and the site, type-checked with the dashboard
```

- [ ] **Step 9: Pastikan website tidak terganggu**

Run: `npx tsc --noEmit -p . ; echo tsc $?`
Expected: `tsc 0`

- [ ] **Step 10: Checkpoint** — `git status --short` (tanpa commit).

---

### Tugas 2: `wrangler.jsonc` dan migrasi database

**Files:**
- Create: `admin/wrangler.jsonc`, `admin/migrations/auth/0001_init.sql`, `admin/migrations/content/0001_init.sql`, `admin/migrations/media/0001_init.sql`

- [ ] **Step 1: Tulis `admin/wrangler.jsonc`**

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  // The SAJIWA CMS: the dashboard (static SPA) and its API, at admin.sajiwa.co.id (until then *.workers.dev).
  "name": "sajiwa-admin",
  "main": "worker/index.ts",
  "compatibility_date": "2026-11-25",
  "workers_dev": true,
  "assets": {
    "not_found_handling": "single-page-application",
    "run_worker_first": ["/api/*", "/media/*"]
  },
  // One database per concern (auth stays apart from content). database_id: replaced by the real ids when the
  // databases are made on Cloudflare (plan 4); preview_database_id keeps local development on its own copy, and the
  // website's wrangler.jsonc uses the same preview ids so both read one local database.
  "d1_databases": [
    { "binding": "AUTH_DB", "database_name": "sajiwa-auth", "database_id": "00000000-0000-0000-0000-00000000a001", "preview_database_id": "00000000-0000-0000-0000-00000000a001", "migrations_dir": "migrations/auth" },
    { "binding": "CONTENT_DB", "database_name": "sajiwa-content", "database_id": "00000000-0000-0000-0000-00000000c001", "preview_database_id": "00000000-0000-0000-0000-00000000c001", "migrations_dir": "migrations/content" },
    { "binding": "MEDIA_DB", "database_name": "sajiwa-media", "database_id": "00000000-0000-0000-0000-00000000e001", "preview_database_id": "00000000-0000-0000-0000-00000000e001", "migrations_dir": "migrations/media" }
  ],
  // Published image sizes (read by the website too), and the uploaded originals (private).
  "r2_buckets": [
    { "binding": "MEDIA", "bucket_name": "sajiwa-media" },
    { "binding": "ORIGINALS", "bucket_name": "sajiwa-originals" }
  ],
  // Monday 03:00 UTC: remove images nothing has used for a week (worker/media.ts, cleanupMedia)
  "triggers": { "crons": ["0 3 * * 1"] },
  "vars": { "PUBLIC_SITE_URL": "https://sajiwa.co.id" },
  "observability": { "enabled": true }
}
```

- [ ] **Step 2: Salin migrasi auth dan media, lalu sesuaikan komentarnya**

```bash
K=/d/Project/Custompedia/Kadanglabo/admin
mkdir -p admin/migrations/auth admin/migrations/content admin/migrations/media
cp $K/migrations/auth/0001_init.sql admin/migrations/auth/
cp $K/migrations/media/0001_init.sql admin/migrations/media/
sed -i 's/kadanglabo-auth/sajiwa-auth/; s/kadanglabo-media/sajiwa-media/g; s/kadanglabo-originals/sajiwa-originals/; s/ (the same naming as public\/img)//' admin/migrations/auth/0001_init.sql admin/migrations/media/0001_init.sql
grep -n "kadanglabo" admin/migrations -r ; echo "grep $?"
```
Expected: `grep 1` (tidak ada lagi kata kadanglabo).

- [ ] **Step 3: Tulis `admin/migrations/content/0001_init.sql`**

```sql
-- sajiwa-content: events (Talks & Events), roles (Careers) and the settings of the Events and Careers pages.
-- `draft` is what the editor works on; `published` is the snapshot the website shows. Editing something live changes
-- nothing on the website until it is published again. JSON shapes: shared/content.ts.
CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  state TEXT NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'published', 'taken_down', 'trashed')),
  title TEXT NOT NULL,                      -- Indonesian title, for lists and search
  starts_at TEXT NOT NULL,                  -- ISO 8601 with offset, for the list's order
  draft TEXT NOT NULL,                      -- EventContent JSON
  published TEXT,                           -- EventContent JSON, null until the first publish
  dirty INTEGER NOT NULL DEFAULT 1,         -- the draft differs from what is published
  created_by TEXT,
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  published_at TEXT,
  trashed_at TEXT
);
CREATE INDEX events_state ON events(state, starts_at);

CREATE TABLE roles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  state TEXT NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'published', 'taken_down', 'trashed')),
  title TEXT NOT NULL,                      -- Indonesian title, for lists and search
  posted TEXT NOT NULL,                     -- YYYY-MM-DD, newest first on the website
  draft TEXT NOT NULL,                      -- RoleContent JSON
  published TEXT,
  dirty INTEGER NOT NULL DEFAULT 1,
  created_by TEXT,
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  published_at TEXT,
  trashed_at TEXT
);
CREATE INDEX roles_state ON roles(state, posted);

-- one settings document per website page, with its own draft and published copy (no trash)
CREATE TABLE pages (
  key TEXT PRIMARY KEY CHECK (key IN ('careers', 'events')),
  draft TEXT NOT NULL,
  published TEXT,
  dirty INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  published_at TEXT
);

-- bumped on every publish / take down, so the website's cache key changes
CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
INSERT INTO meta (key, value) VALUES ('version', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));

-- a draft shown on the website through a link that expires after an hour (the Preview button)
CREATE TABLE previews (
  token TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('event', 'role', 'page')),
  ref TEXT NOT NULL,                        -- the event or role slug, or the page key
  content TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
```

- [ ] **Step 4: Jalankan migrasi lokal**

```bash
cd admin && npm run db:migrate:local
```
Expected: ketiga database melaporkan `0001_init.sql` ✅, dan folder `.wrangler/state/v3/d1` muncul di **root repo** (bukan di `admin/`). Cek dengan `ls ../.wrangler/state/v3/d1`.

- [ ] **Step 5: Checkpoint** — `git status --short` (tanpa commit). `.wrangler/` tidak boleh muncul karena sudah ada di `.gitignore` root.

---

### Tugas 3: Harness uji dan uji fondasi (gagal dulu)

**Files:**
- Create: `admin/tests/harness.mjs`, `admin/tests/test-foundation.mjs`

- [ ] **Step 1: Tulis `admin/tests/harness.mjs`**

```js
/** Run the real Worker handlers against disposable SQLite databases and in-memory buckets (never .wrangler, never production). */
import { tmpdir } from 'node:os'
import { DatabaseSync } from 'node:sqlite'
import { build } from 'esbuild'
import { readFile, writeFile, readdir, mkdtemp } from 'node:fs/promises'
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
      export { hashPassword } from './worker/crypto.ts';
      export { insertUserSql } from './worker/accounts.ts';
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
export const { worker, cleanupMedia, hashPassword, insertUserSql } = await import(pathToFileURL(modulePath).href)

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
export function imageForm(filename = 'poster.jpg') {
  const form = new FormData()
  form.append('meta', JSON.stringify({ filename, w: 640, h: 800, color: '#9f5738', sizes: [640] }))
  form.append('w640', new File([new Uint8Array([82, 73, 70, 70])], '640.webp', { type: 'image/webp' }))
  form.append('original', new File([new Uint8Array([255, 216, 255])], filename, { type: 'image/jpeg' }))
  return form
}
```

- [ ] **Step 2: Tulis `admin/tests/test-foundation.mjs`**

```js
import assert from 'node:assert/strict'
import { addUser, client, cleanupMedia, imageForm, makeEnv, setupCache } from './harness.mjs'

setupCache()
const env = await makeEnv()
const checks = []
const check = (name) => (checks.push(name), console.log('PASS', name))

const admin = client(env)
const hit = async (c, method, path, body, status = 200) => {
  const r = await c.request(method, path, body)
  assert.equal(r.status, status, `${method} ${path}: ${JSON.stringify(r.data)}`)
  return r.data
}

// --- sign-in --------------------------------------------------------------------------------------------------------
assert.equal((await admin.request('GET', '/api/media', undefined, { auth: false })).status, 401)
check('unauthenticated access rejected')

assert.equal((await admin.login('custompedia', '12345')).status, 401)
check('no built-in account (custompedia / 12345 does not exist)')

const adminId = await addUser(env, { username: 'sajiwa', name: 'Sajiwa Admin', role: 'admin', password: 'rahasia-123' })
assert.equal((await admin.login('sajiwa', 'rahasia-123')).status, 200)
assert.equal((await hit(admin, 'GET', '/api/auth/me')).user.role, 'admin')
check('account from create-admin signs in')

assert.equal((await admin.request('POST', '/api/auth/logout', undefined, { header: false })).status, 403)
check('changes without the dashboard header are refused')

// --- lockout ----------------------------------------------------------------------------------------------------------
const editorId = await addUser(env, { username: 'editor', role: 'editor', password: 'editor-123' })
const ed = client(env)
for (let i = 1; i <= 4; i++) assert.equal((await ed.login('editor', 'salah')).status, 401)
assert.equal((await ed.login('editor', 'salah')).status, 423)
assert.equal((await ed.login('editor', 'editor-123')).status, 423)
await hit(admin, 'POST', `/api/users/${editorId}/unlock`)
assert.equal((await ed.login('editor', 'editor-123')).status, 200)
check('five wrong passwords lock the account; an admin unlocks it')

// --- roles ------------------------------------------------------------------------------------------------------------
assert.equal((await ed.request('GET', '/api/users')).status, 403)
assert.equal((await ed.request('GET', '/api/media')).status, 200)
check('editor manages content, not accounts')

assert.equal((await admin.request('PATCH', `/api/users/${adminId}`, { role: 'editor' })).status, 400)
check('the last admin cannot be demoted')

// --- sessions ---------------------------------------------------------------------------------------------------------
const elsewhere = client(env)
await elsewhere.login('editor', 'editor-123')
await hit(ed, 'POST', '/api/auth/password', { current: 'editor-123', next: 'editor-456' })
assert.equal((await elsewhere.request('GET', '/api/auth/me')).status, 401)
assert.equal((await ed.request('GET', '/api/auth/me')).status, 200)
check('a new password signs out every other session')

await hit(ed, 'POST', '/api/auth/logout')
assert.equal((await ed.request('GET', '/api/auth/me')).status, 401)
check('logout ends the session')

// --- media ------------------------------------------------------------------------------------------------------------
const up = await hit(admin, 'POST', '/api/media', imageForm('poster grand opening.jpg'), 201)
assert.match(up.id, /^poster-grand-opening-[a-z0-9]{6}$/)
assert.ok(env.MEDIA.objects.has(`media/${up.id}-640.webp`))
assert.ok(env.ORIGINALS.objects.size === 1)
const served = await admin.request('GET', `/media/${up.id}-640.webp`, undefined, { auth: false })
assert.equal(served.status, 200)
assert.equal(served.res.headers.get('content-type'), 'image/webp')
assert.match(served.res.headers.get('cache-control'), /immutable/)
check('upload stores the sizes and the original; /media serves them')

env.CONTENT_DB.db
  .prepare('INSERT INTO events (slug, title, starts_at, draft) VALUES (?, ?, ?, ?)')
  .run('grand-opening', 'Grand Opening', '2026-10-23T13:30:00+07:00', JSON.stringify({ poster: up.id }))
const listed = (await hit(admin, 'GET', '/api/media')).items.find((m) => m.id === up.id)
assert.deepEqual(listed.usedIn, [{ title: 'Grand Opening', group: 'Events', kind: 'event' }])
assert.equal((await admin.request('DELETE', `/api/media/${up.id}`)).status, 409)
check('a photo in use cannot be deleted, and the list says where it is used')

env.CONTENT_DB.db.prepare("UPDATE events SET state = 'trashed', draft = '{}', published = ?").run(JSON.stringify({ poster: up.id }))
assert.equal((await admin.request('DELETE', `/api/media/${up.id}`)).status, 409)
env.CONTENT_DB.db.prepare('UPDATE events SET published = NULL').run()
await hit(admin, 'DELETE', `/api/media/${up.id}`)
assert.ok(!env.MEDIA.objects.has(`media/${up.id}-640.webp`))
check('a photo of content in Trash stays until no record mentions it')

const old = await hit(admin, 'POST', '/api/media', imageForm('lama.jpg'), 201)
const fresh = await hit(admin, 'POST', '/api/media', imageForm('baru.jpg'), 201)
env.MEDIA_DB.db.prepare("UPDATE media SET created_at = '2020-01-01T00:00:00.000Z' WHERE id = ?").run(old.id)
assert.equal(await cleanupMedia(env), 1)
assert.ok(!env.MEDIA.objects.has(`media/${old.id}-640.webp`))
assert.ok(env.MEDIA.objects.has(`media/${fresh.id}-640.webp`))
check('weekly cleanup removes only photos unused for a week')

// --- overview ---------------------------------------------------------------------------------------------------------
const storage = await hit(admin, 'GET', '/api/storage')
assert.equal(storage.events.trashed, 1)
assert.equal(storage.roles.draft, 0)
assert.deepEqual(storage.databases.map((d) => d.name), ['sajiwa-content', 'sajiwa-media', 'sajiwa-auth'])
check('storage overview counts events and roles per state')

console.log(`\n${checks.length} checks passed`)
```

- [ ] **Step 3: Jalankan uji dan pastikan gagal**

```bash
cd admin && npm test
```
Expected: FAIL. esbuild melaporkan `Could not resolve "./worker/index.ts"` karena Worker belum ada.

---

### Tugas 4: Inti Worker (env, crypto, akun, validasi, login, pengguna, routing)

**Files:**
- Create: `admin/worker/env.ts`, `admin/worker/crypto.ts`, `admin/worker/accounts.ts`, `admin/worker/validate.ts`, `admin/worker/auth.ts`, `admin/worker/users.ts`, `admin/worker/index.ts`, `shared/content.ts`, `shared/media.ts`

- [ ] **Step 1: Salin file yang dipakai apa adanya**

```bash
K=/d/Project/Custompedia/Kadanglabo/admin
mkdir -p admin/worker shared
cp $K/worker/env.ts $K/worker/crypto.ts $K/worker/users.ts $K/worker/auth.ts admin/worker/
```

- [ ] **Step 2: Tulis `admin/worker/accounts.ts`**

```ts
/** Usernames: 3-32 characters, lower-case letters, digits, dot, underscore or hyphen. */
export const USERNAME = /^[a-z0-9._-]{3,32}$/

export interface NewAccount {
  username: string
  name: string
  role: 'admin' | 'editor'
  hash: string
  salt: string
  iter: number
}

/**
 * The INSERT for one account, for scripts/create-admin.mts (which runs it with `wrangler d1 execute`, where no values
 * can be bound). The username is checked against USERNAME, the hash and salt are base64, the name's quotes are doubled.
 */
export function insertUserSql(a: NewAccount): string {
  if (!USERNAME.test(a.username)) throw new Error('Username 3-32 karakter: huruf kecil, angka, titik, garis bawah atau tanda hubung.')
  const name = a.name.trim().slice(0, 80)
  if (!name) throw new Error('Nama wajib diisi.')
  if (!/^[A-Za-z0-9+/=]+$/.test(a.hash + a.salt) || !Number.isInteger(a.iter)) throw new Error('Hash password tidak valid.')
  const q = (s: string) => `'${s.replace(/'/g, "''")}'`
  return `INSERT INTO users (username, name, role, pw_hash, pw_salt, pw_iter) VALUES (${q(a.username)}, ${q(name)}, ${q(a.role)}, ${q(a.hash)}, ${q(a.salt)}, ${a.iter});`
}
```

- [ ] **Step 3: Tulis `admin/worker/validate.ts`**

```ts
import { z } from 'zod'
import { USERNAME } from './accounts'

/* What the API accepts for accounts. Content schemas join this file with their modules (plan 2). */

export const username = z.string().trim().toLowerCase().regex(USERNAME, 'Username 3-32 karakter: huruf, angka, titik, garis bawah atau tanda hubung')
export const password = z.string().min(8, 'Password minimal 8 karakter').max(200)
export const role = z.enum(['admin', 'editor'])

/** First error message of a failed parse, for a toast or a field. */
export const firstError = (e: z.ZodError) => {
  const i = e.issues[0]
  // the address explains itself; other fields keep their path so the message says which one
  const named = i && i.path.length && !(i.path.length === 1 && i.path[0] === 'slug')
  return i ? `${named ? i.path.join('.') + ': ' : ''}${i.message}` : 'Data tidak valid'
}
```

- [ ] **Step 4: Sesuaikan `admin/worker/auth.ts` (tanpa akun bawaan, nama cookie dan header Sajiwa)**

Jalankan dari root repo:
```bash
python - <<'EOF'
p = 'admin/worker/auth.ts'
s = open(p, encoding='utf-8').read()
def sub(old, new):
    global s
    assert s.count(old) == 1, old
    s = s.replace(old, new)
start = s.index('/** The first account, made the first time anyone signs in to an empty database. */')
end = s.index('export async function startSession')
s = s[:start] + s[end:]
sub("import { now, type AppEnv, type Env, type SessionUser } from './env'", "import { now, type AppEnv, type SessionUser } from './env'")
sub("export const COOKIE = 'kl_session'", "export const COOKIE = 'sj_session'")
sub("  await bootstrap(c.env)\n", "")
sub("c.req.header('x-requested-with') !== 'kadanglabo-admin'", "c.req.header('x-requested-with') !== 'sajiwa-admin'")
sub(" * Sign-in with username and password.", " * Sign-in with username and password. There is no built-in account: the first admin is made with\n * `npm run create-admin` (scripts/create-admin.mts).")
open(p, 'w', encoding='utf-8').write(s)
EOF
grep -n "bootstrap\|12345\|kadanglabo\|kl_" admin/worker/auth.ts ; echo "grep $?"
```
Expected: `grep 1`.

- [ ] **Step 5: Sesuaikan `admin/worker/env.ts`**

Ganti seluruh isinya:
```ts
export interface Env {
  AUTH_DB: D1Database
  CONTENT_DB: D1Database
  MEDIA_DB: D1Database
  MEDIA: R2Bucket
  ORIGINALS: R2Bucket
  ASSETS: Fetcher
  /** The website the dashboard links to and previews on (wrangler.jsonc vars). */
  PUBLIC_SITE_URL: string
}

export interface SessionUser {
  id: number
  username: string
  name: string
  role: 'admin' | 'editor'
}

export type AppEnv = { Bindings: Env; Variables: { user: SessionUser } }

export const now = () => new Date().toISOString()
```

- [ ] **Step 6: Tulis `shared/content.ts`**

```ts
/*
 * The CMS content as the dashboard writes it and the website reads it. The base types are here; the shapes of events,
 * roles and the page settings join with their modules (plan 2).
 */

export type Lang = 'en' | 'id'
/** One text in both languages. */
export type Tx = { en: string; id: string }
/** Where a record stands: Draft → Tayang (published) → Diturunkan (taken_down); Trash (trashed). */
export type RecordState = 'draft' | 'published' | 'taken_down' | 'trashed'

/** An uploaded image as the website needs it: size, dominant colour (`c`) and the widths in R2 (`s`). */
export interface MediaMeta {
  w: number
  h: number
  c: string
  s: number[]
}
```

- [ ] **Step 7: Tulis `shared/media.ts`**

```ts
/*
 * Uploaded images: GET /media/{id}-{width}.webp from the R2 bucket. Served by the dashboard's Worker and by the
 * website's (worker.mjs). A file never changes under its name (every upload gets a new id), so the edge keeps it for a year.
 */

export const MEDIA_PATH = /^\/media\/[a-z0-9-]+-\d+\.webp$/

export async function serveMedia(bucket: R2Bucket, req: Request, ctx: ExecutionContext): Promise<Response> {
  const { pathname } = new URL(req.url)
  if (!MEDIA_PATH.test(pathname)) return new Response('Not found', { status: 404 })
  const cache = (caches as unknown as { default: Cache }).default
  const key = new Request(new URL(pathname, req.url).toString())
  const hit = await cache.match(key)
  if (hit) {
    const etag = hit.headers.get('etag')
    return etag && req.headers.get('if-none-match') === etag ? new Response(null, { status: 304, headers: hit.headers }) : hit
  }
  const obj = await bucket.get(pathname.slice(1))
  if (!obj) return new Response('Not found', { status: 404 })
  const headers = new Headers({ 'content-type': 'image/webp', 'cache-control': 'public, max-age=31536000, immutable', etag: obj.httpEtag })
  const res = new Response(obj.body, { headers })
  ctx.waitUntil(cache.put(key, res.clone()))
  return res
}
```

- [ ] **Step 8: Tulis `admin/worker/index.ts`**

```ts
import { Hono } from 'hono'
import type { AppEnv } from './env'
import { auth, requireUser, sameOrigin } from './auth'
import { users } from './users'
import { cleanupMedia, mediaApi } from './media'
import { storageApi } from './storage'
import { serveMedia } from '../../shared/media'

/*
 * sajiwa-admin: the CMS API under /api and the uploaded images under /media; everything else is the dashboard
 * (static assets, single-page app). Every /api route but sign-in needs a session.
 */

const api = new Hono<AppEnv>().basePath('/api')
api.use('*', sameOrigin)
api.use('*', async (c, next) => {
  await next()
  c.header('cache-control', 'no-store')
})
api.route('/auth', auth)
for (const path of ['/media/*', '/storage/*', '/users/*']) api.use(path, requireUser)
api.route('/media', mediaApi)
api.route('/storage', storageApi)
api.route('/users', users)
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
  // Monday 03:00 UTC (wrangler.jsonc): images nothing has used for a week leave R2
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(cleanupMedia(env).then((n) => console.log(`media cleanup: ${n} removed`)))
  },
} satisfies ExportedHandler<AppEnv['Bindings']>
```

(`media.ts` dan `storage.ts` dibuat di Tugas 6. Sampai saat itu uji masih gagal saat bundling.)

- [ ] **Step 9: Checkpoint** — `git status --short` (tanpa commit).

---

### Tugas 5: Skrip `create-admin`

**Files:**
- Create: `admin/scripts/create-admin.mts`

- [ ] **Step 1: Tulis `admin/scripts/create-admin.mts`**

Node 22.18+ menjalankan TypeScript langsung (type stripping), jadi skrip bisa mengimpor `crypto.ts` dan `accounts.ts` dengan ekstensi `.ts`. Kedua file itu tidak punya import lain.

```ts
/*
 * Make a dashboard account (Admin by default) without a built-in password in the repo.
 *
 *   npm run create-admin                 local database (../.wrangler/state), asks for the details
 *   npm run create-admin -- --remote     the Cloudflare database (after `npx wrangler login`)
 *   npm run create-admin -- --editor     an Editor instead of an Admin
 *
 * ADMIN_USERNAME, ADMIN_NAME and ADMIN_PASSWORD skip the questions (for scripted local setups).
 */
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
import { hashPassword } from '../worker/crypto.ts'
import { insertUserSql, USERNAME } from '../worker/accounts.ts'

const remote = process.argv.includes('--remote')
const role = process.argv.includes('--editor') ? 'editor' : 'admin'

function ask(question: string, hidden = false): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true })
  if (hidden) {
    const out = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream }
    out._writeToOutput = (s: string) => out.output.write(s.startsWith(question) ? s : '')
  }
  return new Promise((done) =>
    rl.question(question, (answer) => {
      rl.close()
      if (hidden) process.stdout.write('\n')
      done(answer)
    }),
  )
}

const username = (process.env.ADMIN_USERNAME ?? (await ask('Username: '))).trim().toLowerCase()
if (!USERNAME.test(username)) throw new Error('Username 3-32 karakter: huruf kecil, angka, titik, garis bawah atau tanda hubung.')
const name = (process.env.ADMIN_NAME ?? (await ask('Nama tampilan: '))).trim()
const password = process.env.ADMIN_PASSWORD ?? (await ask('Password (min. 8 karakter): ', true))
if (password.length < 8) throw new Error('Password minimal 8 karakter.')
if (!process.env.ADMIN_PASSWORD && (await ask('Ulangi password: ', true)) !== password) throw new Error('Password tidak sama.')

const pw = await hashPassword(password)
const dir = mkdtempSync(join(tmpdir(), 'sajiwa-admin-'))
const file = join(dir, 'user.sql')
writeFileSync(file, insertUserSql({ username, name, role, hash: pw.hash, salt: pw.salt, iter: pw.iter }))

const wrangler = fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url))
const where = remote ? ['--remote'] : ['--local', '--persist-to', fileURLToPath(new URL('../../.wrangler/state', import.meta.url))]
const run = spawnSync(process.execPath, [wrangler, 'd1', 'execute', 'sajiwa-auth', ...where, '--yes', '--file', file], {
  cwd: fileURLToPath(new URL('..', import.meta.url)),
  stdio: 'inherit',
})
rmSync(dir, { recursive: true, force: true })
if (run.status !== 0) process.exit(run.status ?? 1)
console.log(`\nAkun ${role === 'admin' ? 'Admin' : 'Editor'} "${username}" dibuat di database ${remote ? 'Cloudflare' : 'lokal'}.`)
```

- [ ] **Step 2: Cek bahwa `wrangler d1 execute` menerima `--yes`**

```bash
cd admin && npx wrangler d1 execute --help | grep -n -- "--yes\|--file\|--persist-to"
```
Expected: ketiga opsi tercetak. Kalau `--yes` tidak ada, hapus `'--yes', ` dari Step 1.

(Pengujian skrip ini ada di Tugas 9, setelah Worker lengkap. Uji otomatis sudah memakai `insertUserSql` dan `hashPassword` yang sama lewat `addUser`.)

---

### Tugas 6: Media dan ringkasan penyimpanan

**Files:**
- Create: `admin/worker/media.ts`, `admin/worker/storage.ts`

- [ ] **Step 1: Tulis `admin/worker/media.ts`**

```ts
import { Hono } from 'hono'
import { z } from 'zod'
import type { AppEnv, Env } from './env'
import { firstError } from './validate'

/*
 * Images. The dashboard resizes every upload in the browser (WebP at 640 / 960 / 1280 / 1920, never wider than the
 * original) and sends the sizes together with the original. They are stored in R2 as media/{id}-{width}.webp and served
 * at /media/{id}-{width}.webp (shared/media.ts) by this Worker and the website's.
 */

export const MEDIA_WIDTHS = [640, 960, 1280, 1920]
const MAX_ORIGINAL = 40 * 1024 * 1024
const MAX_VARIANT = 8 * 1024 * 1024

export const mediaApi = new Hono<AppEnv>()

function slugify(name: string) {
  const base = name.replace(/\.[a-z0-9]+$/i, '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  return base.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'image'
}
const shortId = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 6)

export type Use = { title: string; group: 'Events' | 'Careers'; kind: 'event' | 'role' | 'page' }
const PAGE_GROUP: Record<string, Use['group']> = { events: 'Events', careers: 'Careers' }

/**
 * Where every media id is used: { id: [{ title: 'Grand Opening', group: 'Events', kind: 'event' }, ...] }.
 * Draft and published copies both count, Trash included: a restorable record keeps its photos until it is deleted for good.
 */
export async function mediaUsage(env: Env) {
  const [events, roles, pages] = await env.CONTENT_DB.batch<{ title?: string; key?: string; draft: string; published: string | null }>([
    env.CONTENT_DB.prepare('SELECT title, draft, published FROM events'),
    env.CONTENT_DB.prepare('SELECT title, draft, published FROM roles'),
    env.CONTENT_DB.prepare('SELECT key, draft, published FROM pages'),
  ])
  const used = new Map<string, Use[]>()
  const add = (id: string, use: Use) => {
    const list = used.get(id) ?? []
    if (!list.some((u) => u.title === use.title && u.kind === use.kind)) list.push(use)
    used.set(id, list)
  }
  const scan = (json: string | null, use: Use) => {
    if (json) for (const m of json.matchAll(/"([a-z0-9-]{1,80})"/g)) add(m[1], use)
  }
  for (const r of events.results) for (const json of [r.draft, r.published]) scan(json, { title: r.title ?? '', group: 'Events', kind: 'event' })
  for (const r of roles.results) for (const json of [r.draft, r.published]) scan(json, { title: r.title ?? '', group: 'Careers', kind: 'role' })
  for (const r of pages.results) {
    const group = PAGE_GROUP[r.key ?? ''] ?? 'Events'
    for (const json of [r.draft, r.published]) scan(json, { title: `Halaman ${group}`, group, kind: 'page' })
  }
  return used
}

mediaApi.get('/', async (c) => {
  const [{ results }, used] = await Promise.all([
    c.env.MEDIA_DB.prepare('SELECT * FROM media ORDER BY created_at DESC, id').all<Record<string, unknown> & { id: string; sizes: string }>(),
    mediaUsage(c.env),
  ])
  return c.json({ items: results.map((m) => ({ ...m, sizes: JSON.parse(m.sizes), usedIn: used.get(m.id) ?? [] })) })
})

mediaApi.post('/', async (c) => {
  const form = await c.req.formData().catch(() => null)
  if (!form) return c.json({ error: 'invalid', message: 'Upload tidak terbaca.' }, 400)
  const meta = z
    .object({ filename: z.string().min(1).max(200), w: z.number().int().positive(), h: z.number().int().positive(), color: z.string().regex(/^#[0-9a-f]{6}$/i), sizes: z.array(z.number().int().positive()).min(1).max(6) })
    .safeParse(JSON.parse(String(form.get('meta') ?? '{}')))
  if (!meta.success) return c.json({ error: 'invalid', message: firstError(meta.error) }, 400)
  const m = meta.data

  const variants: [number, File][] = []
  for (const w of m.sizes) {
    const f = form.get(`w${w}`)
    if (!(f instanceof File) || f.type !== 'image/webp' || f.size > MAX_VARIANT) return c.json({ error: 'invalid', message: `Ukuran ${w}px tidak valid.` }, 400)
    variants.push([w, f])
  }
  const original = form.get('original')
  if (original instanceof File && original.size > MAX_ORIGINAL) return c.json({ error: 'too_large', message: 'File asli lebih dari 40 MB.' }, 413)

  let id = `${slugify(m.filename)}-${shortId()}`
  while (await c.env.MEDIA_DB.prepare('SELECT 1 FROM media WHERE id = ?').bind(id).first()) id = `${slugify(m.filename)}-${shortId()}`

  const cache = 'public, max-age=31536000, immutable' // a file never changes under its name
  await Promise.all(variants.map(([w, f]) => c.env.MEDIA.put(`media/${id}-${w}.webp`, f.stream(), { httpMetadata: { contentType: 'image/webp', cacheControl: cache } })))
  let originalKey: string | null = null
  if (original instanceof File) {
    originalKey = `${id}/${m.filename.replace(/[^\w.-]+/g, '_')}`
    await c.env.ORIGINALS.put(originalKey, original.stream(), { httpMetadata: { contentType: original.type || 'application/octet-stream' } })
  }
  const bytes = variants.reduce((s, [, f]) => s + f.size, 0)
  await c.env.MEDIA_DB.prepare(
    'INSERT INTO media (id, filename, w, h, color, sizes, bytes, original_bytes, original_key, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).bind(id, m.filename, m.w, m.h, m.color.toLowerCase(), JSON.stringify(m.sizes), bytes, original instanceof File ? original.size : 0, originalKey, c.get('user').username).run()
  return c.json({ id, w: m.w, h: m.h, c: m.color.toLowerCase(), s: m.sizes }, 201)
})

mediaApi.delete('/:id', async (c) => {
  const id = c.req.param('id')
  const row = await c.env.MEDIA_DB.prepare('SELECT sizes, original_key FROM media WHERE id = ?').bind(id).first<{ sizes: string; original_key: string | null }>()
  if (!row) return c.json({ error: 'not_found', message: 'Foto tidak ditemukan.' }, 404)
  const usedIn = (await mediaUsage(c.env)).get(id) ?? []
  if (usedIn.length) return c.json({ error: 'in_use', message: `Foto masih dipakai di: ${usedIn.map((u) => u.title).join(', ')}.`, usedIn }, 409)
  await c.env.MEDIA.delete((JSON.parse(row.sizes) as number[]).map((w) => `media/${id}-${w}.webp`))
  if (row.original_key) await c.env.ORIGINALS.delete(row.original_key)
  await c.env.MEDIA_DB.prepare('DELETE FROM media WHERE id = ?').bind(id).run()
  return c.json({ ok: true })
})

const UNUSED_DAYS = 7

/** Delete every image nothing has used for a week (uploaded and then replaced, or its record deleted for good). */
export async function cleanupMedia(env: Env) {
  const used = await mediaUsage(env)
  const before = new Date(Date.now() - UNUSED_DAYS * 864e5).toISOString()
  const { results } = await env.MEDIA_DB.prepare('SELECT id, sizes, original_key FROM media WHERE created_at < ?').bind(before).all<{ id: string; sizes: string; original_key: string | null }>()
  let n = 0
  for (const m of results) {
    if (used.has(m.id)) continue
    await env.MEDIA.delete((JSON.parse(m.sizes) as number[]).map((w) => `media/${m.id}-${w}.webp`))
    if (m.original_key) await env.ORIGINALS.delete(m.original_key)
    await env.MEDIA_DB.prepare('DELETE FROM media WHERE id = ?').bind(m.id).run()
    n++
  }
  return n
}
```

- [ ] **Step 2: Tulis `admin/worker/storage.ts`**

```ts
import { Hono } from 'hono'
import type { AppEnv, Env } from './env'
import type { RecordState } from '../../shared/content'

/* The overview's numbers: how full each database and bucket is, and how many events and roles stand where. */

export const storageApi = new Hono<AppEnv>()

const D1_LIMIT = 10 * 1024 ** 3 // per database on Workers Paid
/** R2's free allowance (10 GB a month), where the photos live; beyond it Cloudflare bills per GB, nothing stops. */
const QUOTA = 10 * 1024 ** 3

/** A database's size in bytes (D1 reports it with every query). */
async function dbSize(db: D1Database) {
  const r = await db.prepare('SELECT 1').run()
  return (r.meta as { size_after?: number }).size_after ?? 0
}

async function counts(env: Env, table: 'events' | 'roles') {
  const { results } = await env.CONTENT_DB.prepare(`SELECT state, COUNT(*) AS n FROM ${table} GROUP BY state`).all<{ state: RecordState; n: number }>()
  const out: Record<RecordState, number> = { draft: 0, published: 0, taken_down: 0, trashed: 0 }
  for (const r of results) out[r.state] = r.n
  return out
}

storageApi.get('/', async (c) => {
  const [auth, content, media, files, events, roles] = await Promise.all([
    dbSize(c.env.AUTH_DB),
    dbSize(c.env.CONTENT_DB),
    dbSize(c.env.MEDIA_DB),
    c.env.MEDIA_DB.prepare('SELECT COUNT(*) AS n, COUNT(original_key) AS o, COALESCE(SUM(bytes), 0) AS bytes, COALESCE(SUM(original_bytes), 0) AS originals FROM media').first<{ n: number; o: number; bytes: number; originals: number }>(),
    counts(c.env, 'events'),
    counts(c.env, 'roles'),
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
    quota: QUOTA,
  })
})
```

- [ ] **Step 3: Jalankan uji**

```bash
cd admin && npm test
```
Expected: 14 baris `PASS ...` lalu `14 checks passed`. (`node:sqlite` mungkin mencetak `ExperimentalWarning`, itu normal.)

- [ ] **Step 4: Type-check Worker**

```bash
cd admin && npx tsc -p tsconfig.worker.json ; echo "tsc $?"
```
Expected: `tsc 0`.

- [ ] **Step 5: Checkpoint** — `git status --short` (tanpa commit).

---

### Tugas 7: Dashboard: salin kerangka UI dari Kadanglabo dan sesuaikan

**Files:**
- Create (salin): `admin/src/main.tsx`, `admin/src/styles.css`, `admin/src/lib/{api.ts,session.tsx,lazy.ts,useFetch.ts,format.ts,image.ts}`, `admin/src/components/{Toaster,Confirm,Thumb,Upload,ImageSlot,MediaPicker,Fields}.tsx`, `admin/src/layout/{Page,Shell,SearchPalette}.tsx`, `admin/src/pages/{ErrorPage,Login,Profile,Users,Media}.tsx`
- Create (baru): `admin/src/lib/types.ts`

- [ ] **Step 1: Salin file**

```bash
K=/d/Project/Custompedia/Kadanglabo/admin/src
mkdir -p admin/src/lib admin/src/components admin/src/layout admin/src/pages
cp $K/main.tsx $K/styles.css admin/src/
cp $K/lib/api.ts $K/lib/session.tsx $K/lib/lazy.ts $K/lib/useFetch.ts $K/lib/format.ts $K/lib/image.ts admin/src/lib/
cp $K/components/Toaster.tsx $K/components/Confirm.tsx $K/components/Thumb.tsx $K/components/Upload.tsx $K/components/ImageSlot.tsx $K/components/MediaPicker.tsx $K/components/Fields.tsx admin/src/components/
cp $K/layout/Page.tsx $K/layout/Shell.tsx $K/layout/SearchPalette.tsx admin/src/layout/
cp $K/pages/ErrorPage.tsx $K/pages/Login.tsx $K/pages/Profile.tsx $K/pages/Users.tsx $K/pages/Media.tsx admin/src/pages/
```

- [ ] **Step 2: Tulis `admin/src/lib/types.ts`**

```ts
import type { RecordState } from '../../../shared/content'

/** GET /api/media: one photo in the library, with where it is used. */
export interface MediaItem {
  id: string
  filename: string
  w: number
  h: number
  color: string
  sizes: number[]
  bytes: number
  original_bytes: number
  created_by: string | null
  created_at: string
  usedIn: { title: string; group: string; kind: 'event' | 'role' | 'page' }[]
}

/** GET /api/storage */
export interface Storage {
  databases: { name: string; bytes: number; limit: number }[]
  buckets: { name: string; bytes: number; objects: number }[]
  events: { [k in RecordState]: number }
  roles: { [k in RecordState]: number }
  /** bytes the total is measured against (R2's free 10 GB) */
  quota: number
}
```

- [ ] **Step 3: Terapkan penyesuaian Sajiwa ke file salinan**

Jalankan dari root repo:
```bash
python - <<'EOF'
import re
def edit(p, pairs):
    s = open(p, encoding='utf-8').read()
    for old, new in pairs:
        assert s.count(old) >= 1, (p, old)
        s = s.replace(old, new)
    open(p, 'w', encoding='utf-8').write(s)

edit('admin/src/lib/api.ts', [("'kadanglabo-admin'", "'sajiwa-admin'")])
edit('admin/src/lib/lazy.ts', [("'kl-admin-reloaded'", "'sj-admin-reloaded'")])

# Fields: no rich text in Sajiwa
p = 'admin/src/components/Fields.tsx'
s = open(p, encoding='utf-8').read()
s = s.replace("import { type Lang, type RichTx, type Tx } from '../../../shared/content'", "import { type Lang, type Tx } from '../../../shared/content'")
s = s.replace("import { RichEditor } from './RichEditor'\n", '')
start = s.index('/** Formatted bilingual text (bold, italic, lists, links). */')
end = s.index('/** A plain single-language input with the same look. */')
s = s[:start] + s[end:]
assert 'RichEditor' not in s and 'RichTx' not in s
open(p, 'w', encoding='utf-8').write(s)

edit('admin/src/components/MediaPicker.tsx', [
    ("const GROUPS = ['Commercial', 'Hospitality', 'Residential', 'Artikel']", "const GROUPS = ['Events', 'Careers']"),
    ('placeholder="Cari nama file atau projek"', 'placeholder="Cari nama file, acara, atau lowongan"'),
])

edit('admin/src/pages/Media.tsx', [
    ("const GROUPS = ['Commercial', 'Hospitality', 'Residential', 'Artikel'] as const", "const GROUPS = ['Events', 'Careers'] as const"),
    ('description="Semua foto yang tersimpan, dikelompokkan per kategori dan per projek. Foto masuk ke sini otomatis setiap kali diunggah di projek atau artikel."',
     'description="Semua foto yang tersimpan, dikelompokkan per Events dan Careers. Foto masuk ke sini otomatis setiap kali diunggah di acara, lowongan, atau pengaturan halaman."'),
    ('placeholder="Cari nama file atau projek"', 'placeholder="Cari nama file, acara, atau lowongan"'),
    ("aria-label={group === 'Artikel' ? 'Artikel' : 'Projek'}", 'aria-label="Dipakai di"'),
    ("all: group === 'Artikel' ? 'Semua artikel' : 'Semua projek'", "all: 'Semua'"),
    ("'Foto muncul di sini setelah diunggah di projek atau artikel.'", "'Foto muncul di sini setelah diunggah di acara, lowongan, atau pengaturan halaman.'"),
])

edit('admin/src/pages/Login.tsx', [
    ('over a Kadanglabo building', 'over the SAJIWA showroom'),
    ('src="/login-1920.webp"', 'src="/login-1600.webp"'),
    ('srcSet="/login-1280.webp 1280w, /login-1920.webp 1920w"', 'srcSet="/login-1080.webp 1080w, /login-1600.webp 1600w"'),
    ('<img src="/brand/kadanglabo-logo-white.svg" alt="Kadanglabo" className="mb-8 h-8 w-auto opacity-95" />',
     '<img src="/brand/logotype.svg" alt="SAJIWA" className="mb-8 h-8 w-auto opacity-95 brightness-0 invert" />'),
    ('Kelola projek dan artikel website Kadanglabo.', 'Kelola acara dan lowongan website SAJIWA.'),
    ('Hubungi admin Kadanglabo.', 'Hubungi admin SAJIWA.'),
])

# SAJIWA terracotta in place of Kadanglabo orange
p = 'admin/src/styles.css'
s = open(p, encoding='utf-8').read()
s = re.sub(r'  --color-blue-300: #[0-9a-f]{6};\n  --color-blue-400: #[0-9a-f]{6};\n  --color-blue-500: #[0-9a-f]{6};\n  --color-blue-600: #[0-9a-f]{6};\n  --color-blue-700: #[0-9a-f]{6};',
           '  --color-blue-300: #e0bba9;\n  --color-blue-400: #c9876a;\n  --color-blue-500: #9f5738;\n  --color-blue-600: #87482e;\n  --color-blue-700: #6f3a25;', s, count=1)
s = s.replace('make that blue the brand orange', 'make that blue the SAJIWA terracotta')
s = s.replace('/* Kadanglabo orange (the logo) in place of', '/* SAJIWA terracotta (the website\'s accent) in place of')
s = s.replace('--color-kumo-brand: #ec6434;', '--color-kumo-brand: #9f5738;')
s = s.replace('--color-kumo-brand-hover: #d34614;', '--color-kumo-brand-hover: #87482e;')
s = s.replace('--color-kumo-link: #d34614;', '--color-kumo-link: #87482e;')
assert '#ec6434' not in s.lower() and '#d34614' not in s.lower(), 'orange left in styles.css'
open(p, 'w', encoding='utf-8').write(s)
EOF
grep -rn -i "kadanglabo\|projek\|artikel" admin/src | grep -v "^admin/src/layout/" ; echo "grep $?"
```
Expected: `grep 1`. Shell dan SearchPalette disesuaikan di Tugas 8. Kalau grep masih menemukan baris di luar `layout/`, ganti teksnya ke padanan Sajiwa (acara atau lowongan) sebelum lanjut.

- [ ] **Step 4: Checkpoint** — `git status --short` (tanpa commit).

---

### Tugas 8: Dashboard: Shell, pencarian, Ringkasan, dan routing

**Files:**
- Modify: `admin/src/layout/Shell.tsx`, `admin/src/layout/SearchPalette.tsx`
- Create: `admin/src/pages/Overview.tsx`, `admin/src/App.tsx`

- [ ] **Step 1: Sesuaikan `admin/src/layout/Shell.tsx`**

```bash
python - <<'EOF'
p = 'admin/src/layout/Shell.tsx'
s = open(p, encoding='utf-8').read()
def sub(old, new):
    global s
    assert s.count(old) == 1, old
    s = s.replace(old, new)
sub("import { ArrowSquareOut, Buildings, CaretDown, GearSix, House, Pulse, SquaresFour, ImagesSquare, MagnifyingGlass, Newspaper, List, SignOut, User, UserCircle, UsersThree } from '@phosphor-icons/react'",
    "import { ArrowSquareOut, CaretDown, GearSix, House, ImagesSquare, MagnifyingGlass, List, SignOut, User, UserCircle, UsersThree } from '@phosphor-icons/react'")
sub("import { integrations } from '../integrations'\n", '')
sub("export const PUBLIC_SITE = import.meta.env.VITE_PUBLIC_SITE_URL ?? 'https://kadanglabo.com'",
    "export const PUBLIC_SITE = import.meta.env.VITE_PUBLIC_SITE_URL ?? (import.meta.env.DEV ? 'http://localhost:3000' : 'https://sajiwa.co.id')")
sub("          {integrations.map((i, n) => <i.Nav key={n} at={at} />)}\n", '')
start = s.index('              <NavItem icon={Buildings} to="/projects"')
end = s.index('              </Sidebar.MenuItem>\n', start) + len('              </Sidebar.MenuItem>\n')
s = s[:start] + '              <NavItem icon={ImagesSquare} to="/media" active={at(\'/media\')} label="Media" />\n' + s[end:]
sub('                <NavItem icon={Pulse} to="/monitoring" active={at(\'/monitoring\')} label="Monitoring" />\n', '')
sub('aria-label="Kadanglabo, ke Ringkasan"', 'aria-label="SAJIWA, ke Ringkasan"')
sub('<img src="/brand/kadanglabo-mark.svg" alt="" className="size-7 shrink-0" />', '<img src="/brand/logogram.svg" alt="" className="size-7 shrink-0" />')
sub('text-kumo-strong">Kadanglabo</span>', 'text-kumo-strong">SAJIWA</span>')
open(p, 'w', encoding='utf-8').write(s)
EOF
grep -n "Kadanglabo\|kadanglabo\|projects\|articles\|integrations\|monitoring" admin/src/layout/Shell.tsx ; echo "grep $?"
```
Expected: `grep 1`. Menu Events dan Careers ditambahkan di Rencana 2.

- [ ] **Step 2: Ganti bagian atas `admin/src/layout/SearchPalette.tsx`**

Bagian dari awal file sampai baris `  }, [q, projects.data, articles.data, user])` diganti dengan blok di bawah. Sisa file (input, daftar hasil, petunjuk keyboard) tetap.

```bash
python - <<'EOF'
p = 'admin/src/layout/SearchPalette.tsx'
s = open(p, encoding='utf-8').read()
marker = '  }, [q, projects.data, articles.data, user])\n'
assert s.count(marker) == 1
head = '''import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Dialog } from '@cloudflare/kumo'
import { ArrowDown, ArrowRight, ArrowUp, ArrowElbowDownLeft, House, ImagesSquare, MagnifyingGlass, UserCircle, UsersThree, type Icon } from '@phosphor-icons/react'
import { useSession } from '../lib/session'
import { matches } from '../lib/format'

/*
 * Ctrl/⌘ K, after Cloudflare's quick search: the dashboard's pages as "Name - kind", the current row marked with an
 * arrow, keyboard hints at the bottom. Events and roles join the list with their modules (plan 2).
 */

type Hit = { key: string; label: string; kind: string; to: string; icon: Icon }
type Group = { title: string; hits: Hit[] }

export function SearchPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const navigate = useNavigate()
  const { user } = useSession()
  const [q, setQ] = useState('')
  const [at, setAt] = useState(0)
  const list = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) (setQ(''), setAt(0))
  }, [open])

  const groups = useMemo<Group[]>(() => {
    const pages: Hit[] = [
      { key: 'p:/', label: 'Ringkasan', kind: 'Halaman', to: '/', icon: House },
      { key: 'p:/media', label: 'Media', kind: 'Konten', to: '/media', icon: ImagesSquare },
      ...(user?.role === 'admin' ? [{ key: 'p:/users', label: 'Pengguna', kind: 'Admin', to: '/users', icon: UsersThree }] : []),
      { key: 'p:/profile', label: 'Profil & password', kind: 'Akun', to: '/profile', icon: UserCircle },
    ]
    if (!q.trim()) return [{ title: 'Halaman', hits: pages }]
    return [{ title: 'Halaman', hits: pages.filter((h) => matches(`${h.label} ${h.kind}`, q)) }].filter((g) => g.hits.length)
  }, [q, user])
'''
s = head + s[s.index(marker) + len(marker):]
open(p, 'w', encoding='utf-8').write(s)
EOF
```

- [ ] **Step 3: Tulis `admin/src/pages/Overview.tsx`**

```tsx
import { useNavigate } from 'react-router'
import { LayerCard } from '@cloudflare/kumo'
import { Database, ImagesSquare } from '@phosphor-icons/react'
import { Page } from '../layout/Page'
import { useSession } from '../lib/session'
import { useFetch } from '../lib/useFetch'
import { bytes } from '../lib/format'
import type { Storage } from '../lib/types'

/** The first page after sign-in. Events and roles join it with their modules (plan 2). */
export function Overview() {
  const { user } = useSession()
  const navigate = useNavigate()
  const { data: s } = useFetch<Storage>('/storage')
  const used = s ? s.buckets.reduce((n, b) => n + b.bytes, 0) : undefined

  const tiles = [
    { label: 'Foto di Media', value: s?.buckets[0]?.objects, sub: 'dipakai di acara, lowongan, dan halaman', icon: ImagesSquare, to: '/media' },
    { label: 'Penyimpanan foto', value: used === undefined ? undefined : bytes(used), sub: s ? `dari ${bytes(s.quota)} gratis per bulan` : '', icon: Database, to: '/media' },
  ]

  return (
    <Page title={`Halo, ${user?.name.split(' ')[0]}`} description="Ringkasan konten website SAJIWA.">
      <LayerCard className="mb-6 grid overflow-hidden p-0 sm:grid-cols-2">
        {tiles.map((t) => (
          <button key={t.label} onClick={() => navigate(t.to)} className="group border-kumo-hairline p-5 text-left transition hover:bg-kumo-tint max-sm:border-b sm:border-r sm:last:border-r-0">
            <span className="flex items-center gap-2 text-sm text-kumo-subtle">
              <t.icon size={16} /> {t.label}
            </span>
            <span className="mt-2 block text-[28px] font-semibold tabular-nums text-kumo-strong">{t.value ?? '-'}</span>
            <span className="text-xs text-kumo-subtle">{t.sub}</span>
          </button>
        ))}
      </LayerCard>
    </Page>
  )
}
```

- [ ] **Step 4: Pastikan `bytes` ada di `format.ts`**

```bash
grep -n "export const bytes\|export function bytes" admin/src/lib/format.ts
```
Expected: satu baris. (`Media.tsx` Kadanglabo sudah memakainya.)

- [ ] **Step 5: Tulis `admin/src/App.tsx`**

```tsx
import { Suspense, useEffect } from 'react'
import { lazyPage } from './lib/lazy'
import { Navigate, Route, Routes } from 'react-router'
import { Loader } from '@cloudflare/kumo'
import { useSession } from './lib/session'
import { Login } from './pages/Login'
import { Shell } from './layout/Shell'
import { Overview } from './pages/Overview'

const pages = {
  media: () => import('./pages/Media'),
  users: () => import('./pages/Users'),
  profile: () => import('./pages/Profile'),
}
const Media = lazyPage(pages.media)
const Users = lazyPage(pages.users)
const Profile = lazyPage(pages.profile)

/** Once signed in, fetch the other pages while the browser has nothing else to do, so opening them is instant. */
function usePrefetchPages(on: boolean) {
  useEffect(() => {
    if (!on) return
    const run = () => Object.values(pages).forEach((load) => void load().catch(() => {}))
    const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1))
    const id = setTimeout(() => idle(run, { timeout: 4000 }), 800)
    return () => clearTimeout(id)
  }, [on])
}

export function App() {
  const { user } = useSession()
  usePrefetchPages(!!user)
  if (user === undefined) return <Splash />
  if (user === null) return <Login />
  return (
    <Shell>
      <Suspense fallback={<Splash inline />}>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/media" element={<Media />} />
          <Route path="/users" element={user.role === 'admin' ? <Users /> : <Navigate to="/" replace />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </Shell>
  )
}

function Splash({ inline }: { inline?: boolean }) {
  return (
    <div className={`grid place-items-center ${inline ? 'py-32' : 'h-full'}`}>
      <Loader size="lg" />
    </div>
  )
}
```

- [ ] **Step 6: Build dashboard (type-check dan bundel)**

```bash
cd admin && npm run build
```
Expected: `tsc -b` tanpa error dan `vite build` selesai (`dist/` dibuat). Kalau tsc melaporkan import yang hilang dari file salinan (misalnya komponen yang belum disalin), salin file itu dari Kadanglabo dengan cara yang sama seperti Tugas 7 Step 1, lalu jalankan grep Tugas 7 Step 3 lagi.

- [ ] **Step 7: Checkpoint** — `git status --short` (tanpa commit). `admin/dist` dan `admin/node_modules` tidak boleh muncul (ada di `admin/.gitignore`).

---

### Tugas 9: Uji menyeluruh di laptop

**Files:** tidak ada yang berubah, kecuali ada temuan.

- [ ] **Step 1: Buat akun Admin lokal lewat skrip**

```bash
cd admin && ADMIN_USERNAME=sajiwa ADMIN_NAME="Sajiwa Admin" ADMIN_PASSWORD=<password-lokal> npm run create-admin
```
Expected: wrangler menjalankan 1 query, lalu tercetak `Akun Admin "sajiwa" dibuat di database lokal.`

- [ ] **Step 2: Jalankan dashboard**

```bash
cd admin && npm run dev
```
(Jalankan di latar belakang.) Expected: Vite siap di `http://localhost:5174`.

- [ ] **Step 3: Cek di browser (Playwright), desktop 1440 dan ponsel 390**
  - Halaman login: foto showroom, logo SAJIWA putih, teks "Kelola acara dan lowongan website SAJIWA."
  - Login dengan `sajiwa` / `<password-lokal>` → Ringkasan "Halo, Sajiwa" dengan dua tile.
  - Sidebar: Ringkasan, Konten › Media, Admin › Pengguna, Akun › Kelola akun. Logo SAJIWA. Warna aksen terracotta.
  - Pengguna: buat akun Editor `editor1`, lalu kunci dan buka kunci lewat menu ⋯.
  - Kelola akun: ganti nama tampilan.
  - Media: tampil kosong ("Belum ada foto").
  - Ctrl K: pencarian menampilkan halaman-halaman di atas.
  - Ponsel 390: tombol Menu membuka sidebar, tanpa scroll horizontal.
  - Logout kembali ke halaman login.

- [ ] **Step 4: Uji otomatis dan build terakhir**

```bash
cd admin && npm test && npm run build ; cd .. && npx tsc --noEmit -p . && node node_modules/eslint/bin/eslint.js src ; echo "done $?"
```
Expected: `14 checks passed`, build admin sukses, type-check dan lint website lolos (`done 0`).

- [ ] **Step 5: Matikan dev server, hapus file sementara**

Matikan proses `npm run dev` yang dijalankan di Step 2. Hapus `.playwright-mcp/` di root kalau terbentuk.

---

### Tugas 10: Dokumentasi

**Files:**
- Create: `admin/README.md`
- Modify: `README.md` (root)

- [ ] **Step 1: Tulis `admin/README.md`**

````markdown
# SAJIWA CMS (admin.sajiwa.co.id)

Dashboard untuk mengelola konten website SAJIWA. Kerangkanya diadaptasi dari admin Kadanglabo.
Konten disimpan di Cloudflare **D1**, foto di **R2**. Rencana dan desain: `docs/superpowers/specs/2026-12-21-admin-cms-design.md`.

## Arsitektur

| Bagian | Isi |
| --- | --- |
| Worker `sajiwa-admin` (folder ini) | Dashboard (React + Kumo UI) + API `/api/*` (login, pengguna, foto) + `/media/*` |
| Worker `sajiwa-web` (root repo) | Website; nanti membaca konten tayang dan `/media/*` (hanya membaca) |
| D1 `sajiwa-auth` | Akun dan sesi login (tidak pernah dibaca website) |
| D1 `sajiwa-content` | Acara, lowongan, pengaturan halaman (draft + versi tayang) |
| D1 `sajiwa-media` | Data foto (ukuran, warna, ukuran tersedia) |
| R2 `sajiwa-media` | Foto WebP 640 / 960 / 1280 / 1920 (`media/{id}-{lebar}.webp`) |
| R2 `sajiwa-originals` | File asli upload (privat) |

## Menjalankan di laptop

```sh
cd admin
npm install
npm run db:migrate:local      # sekali: buat tabel di D1 lokal (../.wrangler/state, dipakai bersama website)
npm run create-admin          # sekali: buat akun Admin pertama (username, nama, password ditanyakan)
npm run dev                   # dashboard di http://localhost:5174
```

Tidak ada akun bawaan dan tidak ada password di repo. Akun berikutnya dibuat dari menu **Pengguna**.

## Aturan login

- Masuk dengan username dan password; tidak ada pendaftaran, semua akun dibuat admin.
- **5 kali salah password → akun terkunci.** Admin membuka kunci atau mereset password dari menu ⋯ di halaman
  Pengguna. Reset password juga mengeluarkan akun itu dari semua perangkat.
- Peran **Admin**: konten + kelola pengguna. **Editor**: konten saja. Admin aktif terakhir tidak bisa diturunkan atau dihapus.
- Password minimal 8 karakter, disimpan sebagai hash PBKDF2-SHA256; sesi berlaku 14 hari (cookie HttpOnly, Secure, SameSite=Strict).

## Foto

Foto diperkecil di browser sebelum diunggah (WebP 640/960/1280/1920 + file asli), jadi tidak perlu Cloudflare Images.
Foto yang masih dipakai (termasuk oleh konten di Trash) tidak bisa dihapus. Foto yang 7 hari tidak dipakai dihapus otomatis
tiap Senin.

## Pemeriksaan

```sh
cd admin
npm test          # Worker asli di SQLite memori + bucket memori; tidak menyentuh .wrangler atau production
npm run build     # type-check + build dashboard
```
````

- [ ] **Step 2: Tambahkan rujukan di `README.md` root**

Tambahkan section baru tepat sebelum `## Karier`:
```markdown
## CMS (admin)

Dashboard admin ada di folder `admin/` (Worker `sajiwa-admin`, dibangun dari admin Kadanglabo). Cara menjalankan dan
aturannya ada di `admin/README.md`. Saat ini baru fondasi (login, pengguna, foto); modul Events dan Careers menyusul.
```

- [ ] **Step 3: Checkpoint akhir** — `git status --short`. Laporkan ke pemilik repo file baru dan yang berubah, hasil `npm test`, build, dan cek browser. Sertakan perintah commit yang disarankan (pemilik yang menjalankan):

```bash
git add admin shared tsconfig.json eslint.config.mjs README.md docs/superpowers
git commit -m "CMS admin foundation: sign-in, users, media and the content schema (sajiwa-admin)"
```

## Catatan setelah review (21 Des 2026)

Kode di atas ditulis sebelum review. Yang berubah di kode sebenarnya (rencana ini tidak ditulis ulang):

- **A. Login & kunci akun.** Percobaan salah dipesan secara atomik sebelum password diperiksa: `UPDATE users SET failed_attempts = failed_attempts + 1 ... WHERE locked_at IS NULL AND disabled = 0 AND failed_attempts < 5 RETURNING failed_attempts`. Percobaan ke-5 yang salah mengunci akun (423). Akun nonaktif/terkunci tetap menjalankan `verifyPassword`; status 403/423 hanya dibuka untuk password yang benar, selain itu 401 umum. Field `remaining` dihapus. Throttle IP: baris `login_failures` dicatat dulu, baru dihitung (termasuk percobaan ini); baris dihapus lagi saat login berhasil atau saat ditolak 429.
- **B. `POST /api/auth/password`.** Password saat ini yang salah dihitung ke kunci akun dengan increment atomik yang sama; percobaan ke-5 mengunci akun (423) dan semua sesinya berhenti. Password saat ini yang benar mengembalikan `failed_attempts` ke 0.
- **C. Pembersihan media.** Tabel `media` punya kolom `unused_since` (langsung di `0001_init.sql`, belum ada yang dideploy). `cleanupMedia` menghitung pemakaian sekali, mengosongkan `unused_since` untuk yang dipakai, mengisinya untuk yang baru tak terpakai, dan hanya menghapus yang `unused_since` dan `created_at`-nya lebih lama dari 7 hari (dicek ulang pemakaiannya sebelum menghapus). Pengaman: jika tidak ada pemakaian sama sekali, tabel events/roles/pages kosong, dan baris media ada, tidak ada yang dihapus (peringatan di log).
- **D. Tes pembersihan** ditulis ulang mencakup semua aturan di atas, termasuk pengaman database konten kosong.
- **E. Admin terakhir.** Demote/nonaktifkan/hapus admin memakai syarat di SQL (`NOT (role = 'admin' AND disabled = 0 AND (SELECT COUNT(*) ...) <= 1)`); `changes = 0` menghasilkan 400 `last_admin`. Sesi hanya dihapus bila perubahan benar-benar terjadi. Username yang bentrok (UNIQUE) saat membuat pengguna atau mengganti username di profil menghasilkan 409 `taken`, bukan 500.
- **F. Unggahan.** `meta` yang bukan JSON menghasilkan 400. `sizes` harus unik, menaik, 1..1920, selain yang terakhir harus salah satu dari 640/960/1280/1920, dan yang terakhir sama dengan `w`; `w` dan `h` maksimal 1920. Jika ada penulisan R2/D1 yang gagal, berkas yang sudah tertulis dihapus lalu error dilempar ulang.
- **G.** `/media/*` mengirim `x-content-type-options: nosniff`.
- **H.** Cron mingguan juga memanggil `pruneAuth(env)` (`worker/auth.ts`): sesi kedaluwarsa dan `login_failures` lebih dari 1 hari dihapus.
- **I.** `scripts/create-admin.mts` menghapus berkas SQL sementara (berisi hash password) dengan `try/finally`, juga saat SIGINT.
- **J.** CSS mati dari proyek lain (editor teks `.rt`, semua `.article-*`) dihapus dari `admin/src/styles.css`.
- **K. Saat uji di laptop (Tugas 9).** `compatibility_date` admin menjadi `2026-11-17`: runtime lokal yang dibawa `@cloudflare/vite-plugin` 1.69 belum mendukung 2026-11-25 (website tetap 2026-11-25; dua Worker terpisah). Teks dashboard: petunjuk password "Minimal 8 karakter" (sesuai server) di Pengguna dan Kelola akun, placeholder username `nama.pengguna`. CSS `.admin-location-row` dan `.admin-project-pick` dihapus; `.admin-savebar`, `.admin-content-row`, `.reveal-missing` disimpan untuk Plan 2. Logo sidebar memakai `/favicon.svg` (terracotta). Jumlah uji otomatis: 23.
