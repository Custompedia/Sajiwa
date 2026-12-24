# Admin CMS Sajiwa — Rencana 2: Modul Events, Careers, dan Pengaturan Halaman

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengisi dashboard `sajiwa-admin` dengan modul konten: acara (Events), lowongan (Careers), serta Pengaturan Halaman Events dan Careers, lengkap dengan alur Draft → Publish → Turunkan → Trash, checklist EN/ID, preview, dan uji otomatis.

**Architecture:** Bentuk konten (tipe, nilai bawaan, kunci) dan checklist publish ada di `shared/` tanpa dependency, dipakai Worker, dashboard, dan nanti website (Rencana 3). Worker menambah route Hono `/api/events`, `/api/roles`, `/api/pages/:key`, dan `/api/public/preview/:token`; skema Zod ada di `admin/worker/schemas.ts`. Publish, Turunkan, dan Trash dari konten yang tayang menulis record dan `meta.version` dalam satu batch D1, jadi kegagalan di tengah jalan tidak mengubah apa pun. Dashboard memakai pola editor Kadanglabo (panel Publikasi di kanan, satu tab bahasa untuk seluruh editor, dialog saat meninggalkan halaman) yang disesuaikan untuk Sajiwa.

**Tech Stack:** Cloudflare Workers, D1, R2, Hono 4, Zod 4, React 19, React Router 8, Vite 8, `@cloudflare/kumo`, Tailwind v4, Phosphor icons. Uji otomatis memakai `node:sqlite` dan esbuild (`admin/tests/harness.mjs` dari Rencana 1).

**Spec:** `docs/superpowers/specs/2026-12-21-admin-cms-design.md`

**Urutan rencana:**
- Rencana 1: fondasi admin (selesai).
- Rencana 2 (dokumen ini): modul Events, Lowongan, dan Pengaturan Halaman (API + editor + publish + preview).
- Rencana 3: website membaca CMS (`meta.version` + Cache API, fallback ke data bawaan), halaman `?preview=<token>` dengan penanda "Pratinjau draft" dan `noindex`, komponen gambar untuk foto CMS, serta skrip seed `admin/scripts/seed.mjs` (6 acara, 5 lowongan, kedua pengaturan halaman). Seed menyalin kamus 1:1 karena nama field di Rencana 2 mengikuti kunci kamus.
- Rencana 4: pemasangan di Cloudflare (D1/R2 remote, Workers Build kedua dengan root `admin`, domain `admin.sajiwa.co.id`, migrasi + seed remote, akun Admin pertama).

**Aturan repo:**
- Pemilik repo yang melakukan commit dan push sendiri, sekaligus setelah seluruh CMS selesai. **Jangan jalankan `git add`, `git commit`, atau `git push`.** Setiap tugas diakhiri dengan *checkpoint*: tunjukkan `git status --short` lalu lanjut.
- **Jangan ubah kode website di `src/`** pada Rencana 2.
- Perintah shell dijalankan dari root repo `D:\Project\Custompedia\Sajiwa` (Git Bash), kecuali disebutkan lain. Sumber salinan: `K=/d/Project/Custompedia/Kadanglabo/admin`.
- Hook shell memberi awalan `rtk` pada perintah. Kalau keluarannya terpotong atau aneh, ulangi dengan `rtk proxy <perintah>`. `rtk grep` lambat di mesin ini (tidak ada `rg`); pakai tool Grep/Read atau `grep` biasa.
- Banyak file memakai CRLF. **Semua edit file yang sudah ada memakai skrip Python di bawah**, yang menjaga akhir baris dan gagal kalau teks lama tidak ditemukan tepat satu kali. Simpan sekali sebagai `/tmp/sj_edit.py` (Tugas 1 Step 1), lalu pakai di semua tugas.
- Teks UI admin dalam bahasa Indonesia. Komentar kode dalam bahasa Inggris.
- `admin/wrangler.jsonc` sengaja memakai `compatibility_date` 2026-11-17; jangan diubah. Skema D1 tidak berubah di rencana ini, jadi migrasi lokal tidak perlu dijalankan ulang.
- Class `.admin-savebar`, `.admin-content-row`, `.admin-filterbar`, dan `.reveal-missing` di `admin/src/styles.css` dipakai rencana ini; jangan dihapus.

**Pembagian kerja untuk subagent** (satu grup dikerjakan satu subagent dalam sekali jalan, berurutan):

| Grup | Tugas | Isi |
| --- | --- | --- |
| A | 1–2 | `shared/content.ts` (tipe, nilai bawaan, kunci), `shared/checklist.ts`, ekspor harness, uji checklist, `npm test` menjalankan dua file uji |
| B | 3–6 | Worker: skema Zod, versi, preview, route acara/lowongan, route pengaturan halaman, storage, index; uji API |
| C | 7–9 | Dasar dashboard: tipe, label, reveal, aksi, hook editor; komponen salinan Kadanglabo dan komponen baru; edit `Fields` dan `ImageSlot` |
| D | 10–11 | Daftar konten (`ContentList`) dan editor acara, route Events |
| E | 12–14 | Editor lowongan, Pengaturan Halaman Careers dan Events, route Careers |
| F | 15–17 | Ringkasan, sidebar, Ctrl+K, README, pemeriksaan akhir, cek browser 1440 dan 390 |

---

## Keputusan desain yang tidak ditentukan spec

Dipakai di seluruh rencana. Ringkasannya:

1. **Skema Zod ada di `admin/worker/schemas.ts`, bukan di `shared/`.** Workers Build admin (root `admin`) hanya memasang `admin/node_modules`, jadi `import 'zod'` dari `/shared` gagal di build. Zod juga tidak ada di `package.json` root. `shared/` tetap tanpa dependency (pola Kadanglabo): tipe, nilai bawaan, helper, dan checklist. Skema diberi anotasi `z.ZodType<EventContent>` dan seterusnya, jadi tipe dan skema tidak bisa menyimpang.
2. **Nama field mengikuti kunci kamus website** (`pages.careers.*`, `pages.events.*`, `homeEvents`, `events.items.<slug>`), supaya seed Rencana 3 menyalin 1:1. Label antarmuka (tombol, nama status, label filter) tetap di kamus.
3. **Referensi foto = id media biasa** (`''` = kosong), di dalam `Photo { id, alt: Tx }` dan `FramedPhoto { id, alt, focus }`. Bentuk ini sudah terbaca oleh `mediaUsage` (regex `"([a-z0-9-]{1,80})"`), jadi `worker/media.ts` tidak berubah.
4. **Titik fokus** disimpan sebagai `{ x, y }` dalam persen 0–100 (bawaan 50/50). `objectPosition(focus)` menghasilkan `"44% 50%"` seperti `posterPosition` sekarang.
5. **Teks panjang**: paragraf dipisah satu baris kosong (`paragraphs()`), daftar satu poin per baris (`lines()`), `*kata*` = huruf miring (konvensi kamus yang sudah ada).
6. **Waktu** disimpan ISO dengan offset `+07:00` (`2026-10-23T13:30:00+07:00`), zona tidak disimpan karena selalu `Asia/Jakarta`. `endsAt: ''` = tanpa jam selesai. Mode "hanya tanggal" memakai 00:00 untuk mulai dan 23:59 untuk selesai.
7. **Kunci departemen dan kompetensi** dibuat Worker saat simpan pertama (`assignKeys()` di `shared/content.ts`): slug dari label EN (atau ID) / nama kompetensi, dobel diberi `-2`, `-3`. Setelah ada, kunci tidak pernah berubah walau label diganti. `PUT` mengembalikan draft yang sudah berkunci, dan dashboard memakainya.
8. **Departemen/kompetensi yang dipakai** lowongan di luar Trash (salinan draft maupun tayang) tidak bisa dihapus dari draft Halaman Careers (`409 in_use` dengan nama lowongannya). Hanya kunci yang memang ada di draft tersimpan sebelumnya yang diperiksa. Lowongan di Trash tidak menahan. Publish Halaman Careers memeriksa ulang terhadap lowongan yang tayang. Perlindungan kompetensi adalah tambahan di luar spec (spec hanya menyebut departemen), karena lowongan menyimpan kunci kompetensi dengan cara yang sama.
9. **Lowongan di-publish terhadap Halaman Careers yang tayang**: departemen dan kompetensinya harus ada di salinan *published* Halaman Careers (website memakai salinan itu untuk labelnya). Departemen baru di draft ditandai "(belum di-publish)" di editor lowongan.
10. **Checklist terstruktur**: `Issue { field, label, langs, text? }`. `field` adalah path bertitik (`title`, `poster.alt`, `sessions.0`, `apply.email`) yang sama dengan atribut `data-field` di editor, jadi baris checklist membawa ke field-nya dan tab bahasa pindah ke bahasa yang kosong. Pesan Worker: `Lengkapi dulu: Judul: EN belum diisi; … dan N lainnya.`
11. **`meta.version`** = `<waktu ISO>.<8 karakter acak>` (kunci cache yang pasti berubah, walau dua publish di milidetik yang sama). Berganti saat Publish (record dan halaman), Turunkan, dan Trash dari record yang sedang tayang.
12. **Preview**: `POST …/preview` (body `{ lang }`, bawaan `id`) membuat token 1 jam di tabel `previews` (yang kedaluwarsa dibersihkan sekalian) dan mengembalikan `{ token, path, expires_at }`. Dashboard menyusun URL dengan `PUBLIC_SITE` miliknya (localhost:3000 saat dev). Path: acara `/{lang}/events/{slug}?preview=T`, lowongan `/{lang}/careers?preview=T#posisi-{slug}`, halaman `/{lang}/{careers|events}?preview=T`. `GET /api/public/preview/:token` tanpa sesi mengembalikan `{ kind, ref, content, expires_at }` dengan header `x-robots-tag: noindex, nofollow`; token kedaluwarsa → 404 `expired`. `shared/preview.ts` berisi `readPreview(db, token)` yang dipakai Worker sekarang dan website di Rencana 3. **Sampai Rencana 3, website belum membaca `?preview=`, jadi dialog Preview masih menampilkan halaman tayang.**
13. **Peran Editor** punya akses penuh ke konten (buat, publish, turunkan, trash, hapus permanen, pengaturan halaman); hanya `/api/users` yang khusus Admin (sudah dari Rencana 1).
14. **Menu**: Konten › Events, Careers, Halaman Events, Media. Pengaturan Halaman Careers ada di `/careers/settings` (tombol di daftar Careers, Ringkasan, dan Ctrl+K), sesuai spec "Careers: daftar lowongan, editor lowongan, dan Pengaturan Halaman Careers". Pengaturan Halaman Events di `/events/settings`.
15. **Yang tidak dibawa dari Kadanglabo**: `ReorderDialog` (acara urut tanggal, lowongan urut tanggal posting), Duplikat, `GalleryBuilder` (diganti `PhotoList` yang lebih sederhana, satu foto + alt per item), dan `DataTable` (daftar memakai pola baris seperti `ContentList` Kadanglabo).
16. **Nama nilai IDEAS di bahasa lain** tidak disimpan terpisah: `title` adalah `Tx`, dan website menampilkan judul bahasa lainnya sebagai `alt` (persis isi kamus sekarang).
17. **Kanal Google Form** boleh aktif dengan link kosong (website menampilkan "belum tersedia", perilaku sekarang). Email wajib diisi kalau kanal email aktif. Template pesan dan subjek wajib memuat `{role}`.

---

## Struktur file

```
shared/
  content.ts      (ubah) tipe EventContent, RoleContent, CareersPage, EventsPage; konstanta; nilai bawaan; helper waktu, fokus, kunci
  checklist.ts    (baru) Issue, eventIssues, roleIssues, careersPageIssues, eventsPageIssues, issueText, issuesMessage
  preview.ts      (baru) readPreview(db, token)
admin/worker/
  schemas.ts      (baru) skema Zod konten dan halaman
  version.ts      (baru) bumpVersion(env): statement UPDATE meta untuk batch
  preview.ts      (baru) createPreview, previewPath, langOf, publicApi (GET /api/public/preview/:token)
  content.ts      (baru) contentRoutes('event' | 'role'): daftar, buat, simpan, publish, turunkan, trash, pulihkan, hapus, preview
  pages.ts        (baru) pagesApi: GET/PUT /:key, POST /:key/publish, POST /:key/preview; readPage; perlindungan kunci
  storage.ts      (ubah) jumlah "ada perubahan" per modul + status dua halaman
  index.ts        (ubah) pasang route baru
admin/tests/
  harness.mjs     (ubah) ekspor nilai bawaan dan checklist dari shared/
  test-content.mjs (baru) uji checklist + API konten
admin/package.json  (ubah) npm test menjalankan dua file uji
admin/tsconfig.app.json (ubah) sertakan shared/checklist.ts
admin/src/
  lib/types.ts        (ubah) Kind, ListItem, ContentRecord, PageRecord, Counts, Storage
  lib/labels.ts       (baru) KINDS, label jenis/format/registrasi/tipe kerja/pengaturan kerja/kanal, options()
  lib/reveal.ts       (baru) ke field sebuah Issue lewat [data-field]
  lib/actions.tsx     (baru) aksi baris/editor: publish, turunkan, trash, pulihkan, hapus, preview
  lib/useRecordEditor.ts (baru) hook editor acara/lowongan
  lib/usePageEditor.ts   (baru) hook editor pengaturan halaman
  components/StateBadge.tsx, LeaveDialog.tsx, PreviewDialog.tsx, SaveBar.tsx  (salinan Kadanglabo + edit kecil)
  components/PublishPanel.tsx (baru) panel Publikasi record + halaman, Checklist
  components/Repeater.tsx     (baru) daftar item dengan naik/turun/hapus
  components/FocusField.tsx   (baru) titik fokus + FramedPhotoField (foto + fokus + alt)
  components/PhotoList.tsx    (baru) galeri dokumentasi dengan alt per foto
  components/Fields.tsx       (ubah) prop field/data-field, SlugField terkunci, NamesField, DateTimeField
  components/ImageSlot.tsx    (ubah) prop field
  pages/ContentList.tsx   (baru) daftar acara / lowongan
  pages/EventEditor.tsx   (baru)
  pages/RoleEditor.tsx    (baru)
  pages/CareersSettings.tsx (baru)
  pages/EventsSettings.tsx  (baru)
  pages/Overview.tsx      (ubah) angka per modul + status halaman
  App.tsx, layout/Shell.tsx, layout/SearchPalette.tsx (ubah) route, sidebar, Ctrl+K
admin/README.md, README.md (ubah)
```

---

## Grup A — Bentuk konten dan checklist

### Tugas 1: Uji checklist (gagal dulu) dan skrip edit

**Files:**
- Create: `/tmp/sj_edit.py` (alat bantu, bukan bagian repo), `admin/tests/test-content.mjs`
- Modify: `admin/tests/harness.mjs`, `admin/package.json`

- [ ] **Step 1: Simpan skrip edit CRLF-aware**

```bash
cat > /tmp/sj_edit.py <<'EOF'
"""edit(path, [(old, new), ...]): exact replacements, each `old` must occur exactly once; keeps CRLF/LF."""
def edit(p, pairs):
    s = open(p, encoding='utf-8', newline='').read()
    nl = '\r\n' if '\r\n' in s else '\n'
    for old, new in pairs:
        old, new = old.replace('\n', nl), new.replace('\n', nl)
        assert s.count(old) == 1, (p, s.count(old), old[:80])
        s = s.replace(old, new)
    open(p, 'w', encoding='utf-8', newline='').write(s)

def write(p, text, crlf=False):
    """A new file; CRLF only when asked (copies of CRLF files)."""
    open(p, 'w', encoding='utf-8', newline='').write(text.replace('\n', '\r\n') if crlf else text)
EOF
python -c "import sys; sys.path.insert(0, '/tmp'); import sj_edit; print('ok')"
```
Expected: `ok`. (Di Git Bash, `python` membaca `/tmp` yang sama. Kalau tidak, simpan di `admin/.sj_edit.py` dan hapus di akhir Grup F.)

- [ ] **Step 2: Ekspor nilai bawaan dan checklist dari harness**

```bash
python - <<'EOF'
import sys; sys.path.insert(0, '/tmp'); from sj_edit import edit
edit('admin/tests/harness.mjs', [
("""      export { insertUserSql } from './worker/accounts.ts';
""", """      export { insertUserSql } from './worker/accounts.ts';
      export { assignKeys, blankCareersPage, blankEvent, blankEventsPage, blankRole, CENTER } from '../shared/content.ts';
      export { careersPageIssues, eventIssues, eventsPageIssues, issuesMessage, issueText, roleIssues } from '../shared/checklist.ts';
"""),
("""export const { worker, cleanupMedia, pruneAuth, hashPassword, insertUserSql } = await import(pathToFileURL(modulePath).href)""",
"""export const {
  worker,
  cleanupMedia,
  pruneAuth,
  hashPassword,
  insertUserSql,
  assignKeys,
  blankCareersPage,
  blankEvent,
  blankEventsPage,
  blankRole,
  CENTER,
  careersPageIssues,
  eventIssues,
  eventsPageIssues,
  issuesMessage,
  issueText,
  roleIssues,
} = await import(pathToFileURL(modulePath).href)"""),
])
edit('admin/package.json', [
('"test": "node tests/test-foundation.mjs",', '"test": "node tests/test-foundation.mjs && node tests/test-content.mjs",'),
])
EOF
```

- [ ] **Step 3: Tulis bagian checklist di `admin/tests/test-content.mjs`**

Bagian API ditambahkan di Tugas 3 menggantikan baris penanda `// @api-tests`.

```js
import assert from 'node:assert/strict'
import {
  addUser,
  assignKeys,
  blankCareersPage,
  blankEvent,
  blankEventsPage,
  blankRole,
  careersPageIssues,
  CENTER,
  client,
  eventIssues,
  eventsPageIssues,
  imageForm,
  issuesMessage,
  issueText,
  makeEnv,
  roleIssues,
  setupCache,
} from './harness.mjs'

/* The content modules: the publish checklist (shared/checklist.ts) on its own, then the real Worker routes. */

const checks = []
const check = (name) => (checks.push(name), console.log('PASS', name))
const T = (en, id = en) => ({ en, id })
/** Every empty text of a draft filled in both languages: a complete record without spelling out each field. */
const fillTx = (v) => {
  if (Array.isArray(v)) return v.map(fillTx)
  if (v && typeof v === 'object') {
    const keys = Object.keys(v)
    if (keys.length === 2 && 'en' in v && 'id' in v) return { en: v.en || 'Isi EN', id: v.id || 'Isi ID' }
    return Object.fromEntries(keys.map((k) => [k, fillTx(v[k])]))
  }
  return v
}
const fields = (issues) => issues.map((i) => i.field)

// --- checklist ----------------------------------------------------------------------------------------------------
const bare = eventIssues({ ...blankEvent(), slug: 'talk-material', title: T('', 'Bincang Material') })
assert.deepEqual(bare.find((i) => i.field === 'title').langs, ['en'])
assert.deepEqual(bare.find((i) => i.field === 'summary').langs, ['id', 'en'])
assert.ok(fields(bare).includes('poster'))
assert.equal(issueText(bare.find((i) => i.field === 'title')), 'Judul: EN belum diisi')
assert.equal(issueText(bare.find((i) => i.field === 'summary')), 'Ringkasan: ID & EN belum diisi')
assert.match(issuesMessage(bare), /^Lengkapi dulu: Judul: EN belum diisi; Ringkasan: ID & EN belum diisi; .+ dan \d+ lainnya\.$/)
check('event checklist names every empty text and the language still missing')

const fullEvent = () =>
  fillTx({ ...blankEvent(), slug: 'talk-material', title: T('Material Talk', 'Bincang Material'), poster: { id: 'poster-abc123', alt: T(''), focus: CENTER } })
assert.deepEqual(eventIssues(fullEvent()), [])
assert.deepEqual(fields(eventIssues({ ...fullEvent(), endsAt: '2000-01-01T10:00:00+07:00' })), ['endsAt'])
assert.deepEqual(fields(eventIssues({ ...fullEvent(), hosts: [] })), ['hosts'])
const halfSection = eventIssues({ ...fullEvent(), sections: [{ title: T('Agenda'), text: T(''), list: T('Registrasi', '') }] })
assert.deepEqual(halfSection.map((i) => [i.field, i.langs]), [['sections.0.text', ['id']]])
const badSession = { name: 'Talkshow', startsAt: '2026-10-23T16:00:00+07:00', endsAt: '2026-10-23T15:00:00+07:00', format: 'hybrid', speakers: [] }
assert.deepEqual(fields(eventIssues({ ...fullEvent(), sessions: [badSession] })), ['sessions.0'])
assert.deepEqual(fields(eventIssues({ ...fullEvent(), gallery: [{ id: 'doc-abc123', alt: T('Doc', '') }] })), ['gallery.0.alt'])
check('a complete event has no issues; end before start, no host, half-filled sections, sessions and gallery alt are caught')

const blankC = blankCareersPage()
const careersFull = (photos = { hero: 'hero-abc123', benefit: 'benefit-abc123' }) =>
  fillTx({
    ...blankC,
    hero: { ...blankC.hero, photo: { id: photos.hero, alt: T(''), focus: { x: 50, y: 60 } } },
    intro: { ...blankC.intro, missions: [{ title: T(''), text: T('') }] },
    values: { ...blankC.values, items: [{ letter: 'I', title: T(''), behaviours: T(''), competencies: [{ key: '', name: 'Creative Thinking', text: T('') }] }] },
    benefits: { ...blankC.benefits, photo: { id: photos.benefit, alt: T(''), focus: CENTER }, items: [{ title: T(''), text: T('') }] },
    process: { ...blankC.process, steps: [{ title: T(''), text: T('') }] },
    departments: [{ key: '', label: T('Sales', 'Penjualan') }],
    apply: {
      ...blankC.apply,
      channels: ['whatsapp', 'email'],
      email: 'careers@sajiwa.co.id',
      message: T('Hello Sajiwa, I am applying for {role}', 'Halo Sajiwa, saya melamar {role}'),
      subject: T('Application: {role}', 'Lamaran: {role}'),
    },
  })
assert.deepEqual(careersPageIssues(careersFull()), [])
const keyed = assignKeys(careersFull())
assert.equal(keyed.departments[0].key, 'sales')
assert.equal(keyed.values.items[0].competencies[0].key, 'creative-thinking')
const twice = assignKeys({ ...keyed, departments: [...keyed.departments, { key: '', label: T('Sales', 'Penjualan') }] })
assert.deepEqual(twice.departments.map((d) => d.key), ['sales', 'sales-2'])
assert.deepEqual(assignKeys({ ...twice, departments: twice.departments.map((d) => ({ ...d, label: T('Renamed') })) }).departments.map((d) => d.key), ['sales', 'sales-2'])
check('assignKeys gives departments and competencies a unique key from their name, and never changes it afterwards')

const noRoleTag = careersPageIssues({ ...careersFull(), apply: { ...careersFull().apply, message: T('Hello', 'Halo {role}') } })
assert.deepEqual(noRoleTag.map((i) => [i.field, i.langs]), [['apply.message', ['en']]])
assert.match(issueText(noRoleTag[0]), /\{role\}/)
assert.deepEqual(fields(careersPageIssues({ ...careersFull(), departments: [] })), ['departments'])
assert.deepEqual(fields(careersPageIssues({ ...careersFull(), apply: { ...careersFull().apply, email: '' } })), ['apply.email'])
assert.ok(fields(careersPageIssues(blankCareersPage())).includes('hero.photo'))
check('careers page checklist: texts in both languages, photos, departments, the email, {role} in the templates')

const role = fillTx({ ...blankRole(), slug: 'material-consultant', title: T('Material Consultant'), department: 'sales', competencies: ['creative-thinking'] })
assert.deepEqual(roleIssues(role, keyed), [])
assert.deepEqual(fields(roleIssues(role, null)), ['department'])
assert.deepEqual(fields(roleIssues({ ...role, department: 'design' }, keyed)), ['department'])
assert.deepEqual(fields(roleIssues({ ...role, competencies: ['nope'] }, keyed)), ['competencies'])
assert.deepEqual(fields(roleIssues({ ...role, duties: T('Visit studios', '') }, keyed)), ['duties'])
check('role checklist: texts, and a department and competencies the live careers page defines')

const ep = blankEventsPage()
assert.ok(fields(eventsPageIssues(ep)).includes('hero.photo'))
assert.deepEqual(eventsPageIssues(fillTx({ ...ep, hero: { ...ep.hero, photo: { id: 'hero-abc123', alt: T(''), focus: CENTER } } })), [])
check('events page checklist')

// @api-tests

console.log(`\n${checks.length} checks passed`)
```

- [ ] **Step 4: Jalankan, pastikan gagal**

```bash
cd admin && node tests/test-content.mjs
```
Expected: GAGAL saat build esbuild: `Could not resolve "../shared/checklist.ts"` (atau `No matching export ... "blankEvent"`), karena bentuk konten belum ada.

- [ ] **Step 5: Checkpoint** — `git status --short` (tanpa commit).

---

### Tugas 2: `shared/content.ts` dan `shared/checklist.ts`

**Files:**
- Modify: `shared/content.ts` (ditulis ulang; ekspor lama `Lang`, `Tx`, `RecordState`, `MediaMeta` tetap)
- Create: `shared/checklist.ts`
- Modify: `admin/tsconfig.app.json`

- [ ] **Step 1: Tulis ulang `shared/content.ts`**

```ts
/*
 * The CMS content as the dashboard writes it and the website reads it: events, roles and the settings of the Events
 * and Careers pages. Plain types and small helpers, no dependencies: the admin Worker, the dashboard and (plan 3) the
 * website all import this file. Field names follow the website's dictionaries (pages.careers.*, pages.events.*,
 * homeEvents, events.items.<slug>) so the seed copies them 1:1. Interface labels stay in the dictionaries.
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

/** Indonesian first: the order the dashboard asks for them and lists what is missing. */
export const LANGS: Lang[] = ['id', 'en']
export const tx = (en = '', id = ''): Tx => ({ en, id })

/* Text conventions (as in the dictionaries): paragraphs are separated by a blank line, list items are one per
 * line, and *word* is set in italics. */
export const paragraphs = (s: string) =>
  s
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
export const lines = (s: string) =>
  s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

/** "Bincang Material" -> "bincang-material" (addresses and keys). */
export const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '')

// --- photos -------------------------------------------------------------------------------------------------------

/** The spot of a photo that stays in view when the website crops it, in percent of its width and height. */
export type Focus = { x: number; y: number }
export const CENTER: Focus = { x: 50, y: 50 }
/** CSS object-position for a focus: { x: 44, y: 50 } -> "44% 50%". */
export const objectPosition = (f: Focus) => `${Math.round(f.x)}% ${Math.round(f.y)}%`
/** A library photo by its media id ('' = none yet), with its alt text in both languages. */
export interface Photo {
  id: string
  alt: Tx
}
/** A photo the website crops (poster 4:5, page heroes): with its focal point. */
export interface FramedPhoto extends Photo {
  focus: Focus
}
const framed = (focus: Focus = CENTER): FramedPhoto => ({ id: '', alt: tx(), focus: { ...focus } })

// --- time: always Asia/Jakarta (UTC+7, no daylight saving) ---------------------------------------------------------

export const TIMEZONE = 'Asia/Jakarta'
/** "2026-10-23T13:30:00+07:00" */
export const WIB_ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\+07:00$/
/** "2026-12-15" */
export const DATE_ISO = /^\d{4}-\d{2}-\d{2}$/
export const wibIso = (date: string, time = '00:00') => `${date}T${time}:00+07:00`
export const wibDate = (iso: string) => iso.slice(0, 10)
export const wibTime = (iso: string) => iso.slice(11, 16)
/** Today's date in Semarang. */
export const todayWib = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)

// --- events -------------------------------------------------------------------------------------------------------

export const EVENT_TYPES = ['talk', 'workshop', 'exhibition', 'tour'] as const
export type EventType = (typeof EVENT_TYPES)[number]
export const EVENT_FORMATS = ['offline', 'online', 'hybrid'] as const
export type EventFormat = (typeof EVENT_FORMATS)[number]
/** What the organiser says about registration. Whether the event is over comes from its end time. */
export const REGISTRATIONS = ['soon', 'open', 'full', 'closed'] as const
export type Registration = (typeof REGISTRATIONS)[number]

export interface Venue {
  name: string
  address: string
  city: string
  mapsUrl: string
}
export interface EventHost {
  name: string
  /** '' = none */
  instagram: string
  url: string
}
export interface EventSession {
  name: string
  startsAt: string
  endsAt: string
  format: EventFormat
  speakers: string[]
}
/** A further part of "About the event": paragraphs, a list (one item per line), or both. */
export interface EventSection {
  title: Tx
  text: Tx
  list: Tx
}

/** One event (src/lib/events.ts EventEntry + EventCopy, with the copy of both languages in the record). */
export interface EventContent {
  /** /<lang>/events/<slug>; fixed from the first Publish on */
  slug: string
  type: EventType
  /** a placeholder for a pitch: tagged "Contoh", kept out of search engines and the sitemap */
  example: boolean
  startsAt: string
  /** '' = no end time */
  endsAt: string
  /** the time was never announced: only the date is shown */
  dateOnly: boolean
  venue: Venue
  title: Tx
  /** one or two sentences: the card, the share preview, search results */
  summary: Tx
  /** the opening of "About the event", paragraphs */
  about: Tx
  sections: EventSection[]
  /** 4:5, cropped at its focus */
  poster: FramedPhoto
  /** documentation photos, added after the event */
  gallery: Photo[]
  sessions: EventSession[]
  /** the people leading an event without sessions */
  speakers: string[]
  hosts: EventHost[]
  registration: Registration
  lumaUrl: string
  /** a registration page outside Luma; without either link an open registration goes through WhatsApp */
  registrationUrl: string
}

export const SAJIWA_VENUE: Venue = {
  name: 'SAJIWA',
  address: 'Jalan Puri Arga Golf, BSB City, Semarang',
  city: 'BSB City, Semarang',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sajiwa+Gallery+BSB+City+Semarang',
}
export const SAJIWA_HOST: EventHost = { name: 'SAJIWA', instagram: 'https://www.instagram.com/bysajiwa/', url: '' }

export function blankEvent(): EventContent {
  return {
    slug: '',
    type: 'talk',
    example: false,
    startsAt: wibIso(todayWib(), '19:00'),
    endsAt: '',
    dateOnly: false,
    venue: { ...SAJIWA_VENUE },
    title: tx(),
    summary: tx(),
    about: tx(),
    sections: [],
    poster: framed(),
    gallery: [],
    sessions: [],
    speakers: [],
    hosts: [{ ...SAJIWA_HOST }],
    registration: 'soon',
    lumaUrl: '',
    registrationUrl: '',
  }
}

export const blankSession = (date: string): EventSession => ({ name: '', startsAt: wibIso(date, '10:00'), endsAt: wibIso(date, '12:00'), format: 'offline', speakers: [] })

// --- roles --------------------------------------------------------------------------------------------------------

export const JOB_TYPES = ['fullTime', 'partTime', 'internship'] as const
export type JobType = (typeof JOB_TYPES)[number]
/** "field": the showroom and visits to studios and sites */
export const ARRANGEMENTS = ['onsite', 'field', 'hybrid'] as const
export type Arrangement = (typeof ARRANGEMENTS)[number]
export const ROLE_LOCATION = 'BSB City, Semarang'

/** One open role (src/lib/careers.ts Role + pages.careers.roles.<slug>). */
export interface RoleContent {
  /** anchor on the careers page, #posisi-<slug>; fixed from the first Publish on */
  slug: string
  /** a key of CareersPage.departments */
  department: string
  type: JobType
  arrangement: Arrangement
  location: string
  /** YYYY-MM-DD, newest first on the page */
  posted: string
  /** keys of the competencies defined under the IDEAS values */
  competencies: string[]
  example: boolean
  title: Tx
  summary: Tx
  /** one per line (pages.careers.roles.<slug>.responsibilities) */
  duties: Tx
  /** one per line (…requirements) */
  qualifications: Tx
}

export function blankRole(): RoleContent {
  return {
    slug: '',
    department: '',
    type: 'fullTime',
    arrangement: 'onsite',
    location: ROLE_LOCATION,
    posted: todayWib(),
    competencies: [],
    example: false,
    title: tx(),
    summary: tx(),
    duties: tx(),
    qualifications: tx(),
  }
}

// --- page settings ------------------------------------------------------------------------------------------------

export interface TitledText {
  title: Tx
  text: Tx
}
/** A core competency: its name stays in English in both languages (as in SAJIWA's document); `text` defines it. */
export interface CompetencyDef {
  key: string
  name: string
  text: Tx
}
/** One IDEAS value. The website shows the title of the other language under it. */
export interface CoreValue {
  letter: string
  title: Tx
  /** one behaviour per line */
  behaviours: Tx
  competencies: CompetencyDef[]
}
export interface DepartmentDef {
  key: string
  label: Tx
}
export const APPLY_CHANNELS = ['whatsapp', 'email', 'form'] as const
export type ApplyChannel = (typeof APPLY_CHANNELS)[number]

/** Pengaturan Halaman Careers (pages.key = 'careers'). */
export interface CareersPage {
  meta: { title: Tx; description: Tx }
  hero: { kicker: Tx; title: Tx; description: Tx; cta: Tx; photo: FramedPhoto }
  /** Visi & Misi: lead = the vision, text = what the name means; the last mission is the team's */
  intro: { kicker: Tx; title: Tx; lead: Tx; text: Tx; missionLabel: Tx; missions: TitledText[]; teamLabel: Tx; teamNote: Tx }
  values: { kicker: Tx; title: Tx; lead: Tx; items: CoreValue[] }
  /** photo.alt = pages.careers.benefits.imageAlt; `note` shows only while `example` */
  benefits: { kicker: Tx; title: Tx; lead: Tx; photo: FramedPhoto; items: TitledText[]; note: Tx; example: boolean }
  process: { kicker: Tx; title: Tx; lead: Tx; steps: TitledText[] }
  openings: { kicker: Tx; title: Tx; lead: Tx; empty: TitledText }
  open: { title: Tx; text: Tx; message: Tx; subject: Tx }
  departments: DepartmentDef[]
  /** channels in button order (the first is the main one); whatsapp '' = the site's number; formUrl '' = "not yet" */
  apply: { channels: ApplyChannel[]; whatsapp: string; email: string; formUrl: string; message: Tx; subject: Tx }
}

/** Pengaturan Halaman Events (pages.key = 'events'); `home` is the events part of the home page. */
export interface EventsPage {
  meta: { title: Tx; description: Tx }
  hero: { kicker: Tx; title: Tx; description: Tx; photo: FramedPhoto }
  board: { kicker: Tx; title: Tx; empty: Tx; emptyNote: Tx }
  docs: { kicker: Tx; title: Tx }
  follow: { kicker: Tx; heading: Tx; message: Tx }
  home: { title: Tx; description: Tx }
}

const titled = (): TitledText => ({ title: tx(), text: tx() })

export function blankCareersPage(): CareersPage {
  return {
    meta: { title: tx(), description: tx() },
    hero: { kicker: tx(), title: tx(), description: tx(), cta: tx(), photo: framed() },
    intro: { kicker: tx(), title: tx(), lead: tx(), text: tx(), missionLabel: tx(), missions: [], teamLabel: tx(), teamNote: tx() },
    values: { kicker: tx(), title: tx(), lead: tx(), items: [] },
    benefits: { kicker: tx(), title: tx(), lead: tx(), photo: framed(), items: [], note: tx(), example: false },
    process: { kicker: tx(), title: tx(), lead: tx(), steps: [] },
    openings: { kicker: tx(), title: tx(), lead: tx(), empty: titled() },
    open: { title: tx(), text: tx(), message: tx(), subject: tx() },
    departments: [],
    apply: { channels: [...APPLY_CHANNELS], whatsapp: '', email: '', formUrl: '', message: tx(), subject: tx() },
  }
}

export function blankEventsPage(): EventsPage {
  return {
    meta: { title: tx(), description: tx() },
    hero: { kicker: tx(), title: tx(), description: tx(), photo: framed() },
    board: { kicker: tx(), title: tx(), empty: tx(), emptyNote: tx() },
    docs: { kicker: tx(), title: tx() },
    follow: { kicker: tx(), heading: tx(), message: tx() },
    home: { title: tx(), description: tx() },
  }
}

/** Every competency key defined on the careers page. */
export const competencyKeys = (p: CareersPage) => p.values.items.flatMap((v) => v.competencies.map((c) => c.key)).filter(Boolean)

/**
 * Keys for new departments and competencies (key ''), from their English (else Indonesian) label or name, unique
 * within their list ("sales", "sales-2"). A key, once given, never changes: roles point at it.
 */
export function assignKeys(p: CareersPage): CareersPage {
  const maker = (taken: string[]) => {
    const used = new Set(taken.filter(Boolean))
    return (text: string) => {
      const base = slugify(text)
      if (!base) return ''
      let key = base
      for (let n = 2; used.has(key); n++) key = `${base}-${n}`
      used.add(key)
      return key
    }
  }
  const dept = maker(p.departments.map((d) => d.key))
  const comp = maker(competencyKeys(p))
  return {
    ...p,
    departments: p.departments.map((d) => (d.key ? d : { ...d, key: dept(d.label.en || d.label.id) })),
    values: {
      ...p.values,
      items: p.values.items.map((v) => ({ ...v, competencies: v.competencies.map((c) => (c.key ? c : { ...c, key: comp(c.name) })) })),
    },
  }
}
```

- [ ] **Step 2: Tulis `shared/checklist.ts`**

```ts
import { competencyKeys, LANGS, type CareersPage, type EventContent, type EventsPage, type Lang, type RoleContent, type TitledText, type Tx } from './content'

/*
 * What still stops Publish: the same list in the dashboard (live, as the user types) and in the Worker (the real
 * check). A draft may be saved incomplete; to go live every editorial text needs both languages. Each issue names
 * its field as a dot path ("title", "poster.alt", "sessions.0") that the editor marks with data-field, and the
 * languages still empty ([] when the issue is not about a language).
 */

export interface Issue {
  field: string
  label: string
  langs: Lang[]
  /** the whole row, when "<label>: ID belum diisi" does not say it */
  text?: string
}

const emptyIn = (t: Tx | undefined): Lang[] => LANGS.filter((l) => !t?.[l]?.trim())
const langNames = (langs: Lang[]) => langs.map((l) => l.toUpperCase()).join(' & ')

function collect() {
  const out: Issue[] = []
  /** a text both languages need */
  const text = (field: string, label: string, t: Tx | undefined) => {
    const langs = emptyIn(t)
    if (langs.length) out.push({ field, label, langs })
  }
  /** anything else that must hold; `label` says what is wrong */
  const need = (field: string, label: string, ok: unknown) => {
    if (!ok) out.push({ field, label, langs: [] })
  }
  /** a list of title + text items, at least one */
  const titled = (field: string, label: string, items: TitledText[]) => {
    need(field, `${label}: belum ada isinya`, items.length)
    items.forEach((it, i) => {
      text(`${field}.${i}.title`, `${label} ${i + 1}: judul`, it.title)
      text(`${field}.${i}.text`, `${label} ${i + 1}: isi`, it.text)
    })
  }
  /** a template that must name the role */
  const roleTag = (field: string, label: string, t: Tx) => {
    const langs = LANGS.filter((l) => t[l].trim() && !t[l].includes('{role}'))
    if (langs.length) out.push({ field, label, langs, text: `${label} ${langNames(langs)}: tulis {role} di tempat nama posisi` })
  }
  return { out, text, need, titled, roleTag }
}

/** "Judul: EN belum diisi", "Ringkasan: ID & EN belum diisi", "Poster belum dipilih". */
export const issueText = (i: Issue) => i.text ?? (i.langs.length ? `${i.label}: ${langNames(i.langs)} belum diisi` : i.label)

/** The Worker's refusal: the first three, then how many more. */
export const issuesMessage = (issues: Issue[]) =>
  `Lengkapi dulu: ${issues.slice(0, 3).map(issueText).join('; ')}${issues.length > 3 ? ` dan ${issues.length - 3} lainnya` : ''}.`

export function eventIssues(e: EventContent): Issue[] {
  const c = collect()
  c.text('title', 'Judul', e.title)
  c.text('summary', 'Ringkasan', e.summary)
  c.text('about', 'Tentang acara', e.about)
  e.sections.forEach((s, i) => {
    c.text(`sections.${i}.title`, `Bagian ${i + 1}: judul`, s.title)
    const langs = LANGS.filter((l) => !s.text[l].trim() && !s.list[l].trim())
    if (langs.length) c.out.push({ field: `sections.${i}.text`, label: `Bagian ${i + 1}: paragraf atau daftar`, langs })
  })
  c.need('endsAt', 'Waktu selesai lebih awal dari waktu mulai', !e.endsAt || e.endsAt >= e.startsAt)
  c.need('venue', 'Tempat: nama, alamat, dan kota belum lengkap', e.venue.name.trim() && e.venue.address.trim() && e.venue.city.trim())
  c.need('poster', 'Poster belum dipilih', e.poster.id)
  c.text('poster.alt', 'Teks alternatif poster', e.poster.alt)
  e.gallery.forEach((p, i) => c.text(`gallery.${i}.alt`, `Foto dokumentasi ${i + 1}: teks alternatif`, p.alt))
  e.sessions.forEach((s, i) => {
    c.need(`sessions.${i}`, `Sesi ${i + 1}: nama belum diisi`, s.name.trim())
    c.need(`sessions.${i}`, `Sesi ${i + 1}: jam selesai lebih awal dari jam mulai`, s.endsAt > s.startsAt)
  })
  c.need('hosts', 'Penyelenggara belum diisi', e.hosts.length)
  e.hosts.forEach((h, i) => c.need(`hosts.${i}`, `Penyelenggara ${i + 1}: nama belum diisi`, h.name.trim()))
  return c.out
}

/** `careers` is the live careers page (null until it is first published): it defines departments and competencies. */
export function roleIssues(r: RoleContent, careers: CareersPage | null): Issue[] {
  const c = collect()
  c.text('title', 'Nama posisi', r.title)
  c.text('summary', 'Ringkasan', r.summary)
  c.text('duties', 'Tanggung jawab', r.duties)
  c.text('qualifications', 'Kualifikasi', r.qualifications)
  c.need('location', 'Lokasi belum diisi', r.location.trim())
  if (!careers) {
    c.need('department', 'Halaman Careers belum pernah di-publish: publish dulu supaya departemen dan kompetensinya tampil', false)
    return c.out
  }
  const known = new Set(competencyKeys(careers))
  c.need('department', r.department ? 'Departemen ini belum di-publish di Halaman Careers' : 'Departemen belum dipilih', r.department && careers.departments.some((d) => d.key === r.department))
  c.need('competencies', 'Kompetensi belum dipilih', r.competencies.length)
  c.need('competencies', 'Ada kompetensi yang belum di-publish di Halaman Careers', r.competencies.every((k) => known.has(k)))
  return c.out
}

export function careersPageIssues(p: CareersPage): Issue[] {
  const c = collect()
  c.text('meta.title', 'SEO: judul halaman', p.meta.title)
  c.text('meta.description', 'SEO: deskripsi', p.meta.description)
  c.text('hero.kicker', 'Hero: label kecil', p.hero.kicker)
  c.text('hero.title', 'Hero: judul', p.hero.title)
  c.text('hero.description', 'Hero: deskripsi', p.hero.description)
  c.text('hero.cta', 'Hero: teks tombol', p.hero.cta)
  c.need('hero.photo', 'Hero: foto belum dipilih', p.hero.photo.id)
  c.text('hero.photo.alt', 'Hero: teks alternatif foto', p.hero.photo.alt)

  c.text('intro.kicker', 'Visi & Misi: label kecil', p.intro.kicker)
  c.text('intro.title', 'Visi & Misi: judul', p.intro.title)
  c.text('intro.lead', 'Visi', p.intro.lead)
  c.text('intro.text', 'Makna nama', p.intro.text)
  c.text('intro.missionLabel', 'Label daftar misi', p.intro.missionLabel)
  c.titled('intro.missions', 'Misi', p.intro.missions)
  c.text('intro.teamLabel', 'Label misi tim', p.intro.teamLabel)
  c.text('intro.teamNote', 'Catatan misi tim', p.intro.teamNote)

  c.text('values.kicker', 'Nilai IDEAS: label kecil', p.values.kicker)
  c.text('values.title', 'Nilai IDEAS: judul', p.values.title)
  c.text('values.lead', 'Nilai IDEAS: paragraf pembuka', p.values.lead)
  c.need('values.items', 'Nilai IDEAS: belum ada nilai', p.values.items.length)
  p.values.items.forEach((v, i) => {
    c.need(`values.items.${i}.letter`, `Nilai ${i + 1}: huruf belum diisi`, v.letter.trim())
    c.text(`values.items.${i}.title`, `Nilai ${i + 1}: nama`, v.title)
    c.text(`values.items.${i}.behaviours`, `Nilai ${i + 1}: perilaku`, v.behaviours)
    c.need(`values.items.${i}.competencies`, `Nilai ${i + 1}: belum ada kompetensi`, v.competencies.length)
    v.competencies.forEach((k, j) => {
      c.need(`values.items.${i}.competencies.${j}`, `Nilai ${i + 1}, kompetensi ${j + 1}: nama belum diisi`, k.name.trim())
      c.text(`values.items.${i}.competencies.${j}.text`, `Nilai ${i + 1}, kompetensi ${j + 1}: definisi`, k.text)
    })
  })

  c.text('benefits.kicker', 'Benefit: label kecil', p.benefits.kicker)
  c.text('benefits.title', 'Benefit: judul', p.benefits.title)
  c.text('benefits.lead', 'Benefit: paragraf pembuka', p.benefits.lead)
  c.need('benefits.photo', 'Benefit: foto belum dipilih', p.benefits.photo.id)
  c.text('benefits.photo.alt', 'Benefit: teks alternatif foto', p.benefits.photo.alt)
  c.titled('benefits.items', 'Benefit', p.benefits.items)
  if (p.benefits.example) c.text('benefits.note', 'Benefit: catatan contoh', p.benefits.note)

  c.text('process.kicker', 'Proses rekrutmen: label kecil', p.process.kicker)
  c.text('process.title', 'Proses rekrutmen: judul', p.process.title)
  c.text('process.lead', 'Proses rekrutmen: paragraf pembuka', p.process.lead)
  c.titled('process.steps', 'Langkah', p.process.steps)

  c.text('openings.kicker', 'Daftar lowongan: label kecil', p.openings.kicker)
  c.text('openings.title', 'Daftar lowongan: judul', p.openings.title)
  c.text('openings.lead', 'Daftar lowongan: paragraf pembuka', p.openings.lead)
  c.text('openings.empty.title', 'Saat tidak ada lowongan: judul', p.openings.empty.title)
  c.text('openings.empty.text', 'Saat tidak ada lowongan: teks', p.openings.empty.text)

  c.text('open.title', 'Lamaran terbuka: judul', p.open.title)
  c.text('open.text', 'Lamaran terbuka: teks', p.open.text)
  c.text('open.message', 'Lamaran terbuka: pesan', p.open.message)
  c.text('open.subject', 'Lamaran terbuka: subjek email', p.open.subject)

  c.need('departments', 'Departemen: belum ada', p.departments.length)
  p.departments.forEach((d, i) => c.text(`departments.${i}.label`, `Departemen ${i + 1}`, d.label))

  c.need('apply.channels', 'Cara melamar: aktifkan minimal satu', p.apply.channels.length)
  if (p.apply.channels.includes('email')) c.need('apply.email', 'Email lamaran belum diisi', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.apply.email))
  c.text('apply.message', 'Pesan lamaran', p.apply.message)
  c.roleTag('apply.message', 'Pesan lamaran', p.apply.message)
  c.text('apply.subject', 'Subjek email lamaran', p.apply.subject)
  c.roleTag('apply.subject', 'Subjek email lamaran', p.apply.subject)
  return c.out
}

export function eventsPageIssues(p: EventsPage): Issue[] {
  const c = collect()
  c.text('meta.title', 'SEO: judul halaman', p.meta.title)
  c.text('meta.description', 'SEO: deskripsi', p.meta.description)
  c.text('hero.kicker', 'Hero: label kecil', p.hero.kicker)
  c.text('hero.title', 'Hero: judul', p.hero.title)
  c.text('hero.description', 'Hero: deskripsi', p.hero.description)
  c.need('hero.photo', 'Hero: foto belum dipilih', p.hero.photo.id)
  c.text('hero.photo.alt', 'Hero: teks alternatif foto', p.hero.photo.alt)
  c.text('board.kicker', 'Papan acara: label kecil', p.board.kicker)
  c.text('board.title', 'Papan acara: judul', p.board.title)
  c.text('board.empty', 'Papan acara: teks saat kosong', p.board.empty)
  c.text('board.emptyNote', 'Papan acara: catatan saat kosong', p.board.emptyNote)
  c.text('docs.kicker', 'Dokumentasi: label kecil', p.docs.kicker)
  c.text('docs.title', 'Dokumentasi: judul', p.docs.title)
  c.text('follow.kicker', 'Ajakan follow: label kecil', p.follow.kicker)
  c.text('follow.heading', 'Ajakan follow: judul', p.follow.heading)
  c.text('follow.message', 'Ajakan follow: pesan WhatsApp', p.follow.message)
  c.text('home.title', 'Beranda: judul bagian acara', p.home.title)
  c.text('home.description', 'Beranda: deskripsi bagian acara', p.home.description)
  return c.out
}
```

- [ ] **Step 3: Sertakan checklist di type-check dashboard**

```bash
python - <<'EOF'
import sys; sys.path.insert(0, '/tmp'); from sj_edit import edit
edit('admin/tsconfig.app.json', [('"include": ["src", "../shared/content.ts"]', '"include": ["src", "../shared/content.ts", "../shared/checklist.ts"]')])
EOF
```

- [ ] **Step 4: Jalankan uji, pastikan lolos**

```bash
cd admin && node tests/test-content.mjs
```
Expected: 6 baris `PASS …` lalu `6 checks passed`.

- [ ] **Step 5: Pastikan uji fondasi tetap lolos**

```bash
cd admin && npm test
```
Expected: `23 checks passed` (fondasi) lalu `6 checks passed` (konten).

- [ ] **Step 6: Checkpoint** — `git status --short` (tanpa commit). Yang baru: `shared/checklist.ts`, `admin/tests/test-content.mjs`; yang berubah: `shared/content.ts`, `admin/tests/harness.mjs`, `admin/package.json`, `admin/tsconfig.app.json`.

---

## Grup B — Worker: API konten

### Tugas 3: Uji API (gagal dulu)

**Files:**
- Modify: `admin/tests/test-content.mjs` (baris penanda `// @api-tests` diganti blok di bawah)

- [ ] **Step 1: Tulis uji API**

Simpan blok di bawah sebagai `/tmp/api-tests.mjs`, lalu sisipkan:

```bash
python - <<'EOF'
import sys; sys.path.insert(0, '/tmp'); from sj_edit import edit
edit('admin/tests/test-content.mjs', [('// @api-tests\n', open('/tmp/api-tests.mjs', encoding='utf-8').read())])
EOF
```

Isi `/tmp/api-tests.mjs`:

```js
// --- API ----------------------------------------------------------------------------------------------------------
setupCache()
const env = await makeEnv()
const admin = client(env)
const hit = async (c, method, path, body, status = 200) => {
  const r = await c.request(method, path, body)
  assert.equal(r.status, status, `${method} ${path}: ${JSON.stringify(r.data)}`)
  return r.data
}
const version = () => env.CONTENT_DB.db.prepare("SELECT value FROM meta WHERE key = 'version'").get().value
const row = (table, id) => env.CONTENT_DB.db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id)

for (const path of ['/api/events', '/api/roles', '/api/pages/careers']) assert.equal((await admin.request('GET', path, undefined, { auth: false })).status, 401)
assert.equal((await admin.request('POST', '/api/events', { content: {} }, { header: false })).status, 403)
check('content routes need a session, and changes need the dashboard header')

await addUser(env, { username: 'sajiwa', name: 'Sajiwa Admin', role: 'admin', password: 'rahasia-123' })
await addUser(env, { username: 'editor', name: 'Editor', role: 'editor', password: 'editor-123' })
assert.equal((await admin.login('sajiwa', 'rahasia-123')).status, 200)
const ed = client(env)
assert.equal((await ed.login('editor', 'editor-123')).status, 200)
const upload = async (name) => (await hit(admin, 'POST', '/api/media', imageForm(name), 201)).id
const posterId = await upload('poster.jpg')
const docId = await upload('dokumentasi.jpg')
const heroId = await upload('hero.jpg')
const benefitId = await upload('benefit.jpg')
const eventsHeroId = await upload('events-hero.jpg')
const spareId = await upload('cadangan.jpg')

// --- events: the life of a record ---------------------------------------------------------------------------------
const { id: ev } = await hit(admin, 'POST', '/api/events', { content: { ...blankEvent(), slug: 'talk-material', title: T('', 'Bincang Material') } }, 201)
assert.equal(row('events', ev).state, 'draft')
assert.equal(row('events', ev).title, 'Bincang Material')
const refused = await admin.request('POST', `/api/events/${ev}/publish`)
assert.equal(refused.status, 400)
assert.equal(refused.data.error, 'incomplete')
assert.deepEqual(refused.data.issues.find((i) => i.field === 'title').langs, ['en'])
assert.match(refused.data.message, /^Lengkapi dulu: Judul: EN belum diisi/)
assert.equal(row('events', ev).state, 'draft')
check('Publish is refused while a text is empty in either language, with the list of what is missing')

const v0 = version()
const complete = { ...fullEvent(), poster: { id: posterId, alt: T('Poster EN', 'Poster ID'), focus: { x: 40, y: 50 } }, gallery: [{ id: docId, alt: T('Doc EN', 'Doc ID') }] }
assert.equal((await hit(admin, 'PUT', `/api/events/${ev}`, { content: complete })).dirty, true)
assert.ok((await hit(admin, 'POST', `/api/events/${ev}/publish`)).published_at)
let r = row('events', ev)
assert.equal(r.state, 'published')
assert.equal(r.dirty, 0)
assert.equal(r.published, r.draft)
assert.notEqual(version(), v0)
const listed = (await hit(admin, 'GET', '/api/events')).items.find((i) => i.id === ev)
assert.equal(listed.poster, posterId)
assert.equal(listed.ever_published, 1)
assert.equal((await hit(admin, 'GET', `/api/events/${ev}`)).draft.poster.focus.x, 40)
check('Publish puts the draft live, clears “ada perubahan” and changes meta.version')

const edited = { ...complete, summary: T('New summary', 'Ringkasan baru') }
assert.equal((await hit(admin, 'PUT', `/api/events/${ev}`, { content: edited })).dirty, true)
r = row('events', ev)
assert.equal(JSON.parse(r.published).summary.id, complete.summary.id)
assert.equal(r.dirty, 1)
assert.equal((await hit(admin, 'PUT', `/api/events/${ev}`, { content: complete })).dirty, false)
check('editing a live event changes only the draft; saving it back to the live version clears “ada perubahan”')

const locked = await admin.request('PUT', `/api/events/${ev}`, { content: { ...complete, slug: 'talk-baru' } })
assert.equal(locked.status, 409)
assert.equal(locked.data.error, 'slug_locked')
const { id: ev2 } = await hit(admin, 'POST', '/api/events', { content: { ...complete, slug: 'workshop-batu' } }, 201)
await hit(admin, 'PUT', `/api/events/${ev2}`, { content: { ...complete, slug: 'workshop-batu-alam' } })
assert.equal(row('events', ev2).slug, 'workshop-batu-alam')
const taken = await admin.request('POST', '/api/events', { content: complete })
assert.equal(taken.status, 409)
assert.equal(taken.data.error, 'taken')
assert.equal((await admin.request('POST', '/api/events', { content: { ...complete, slug: 'Bukan Slug!' } })).status, 400)
assert.equal((await admin.request('POST', '/api/events', { content: { ...complete, slug: 'jam-salah', startsAt: '2026-10-23 13:30' } })).status, 400)
check('the address can change until the first Publish, then it is locked; a taken or malformed address or time is refused')

await hit(admin, 'PUT', `/api/events/${ev}`, { content: edited })
const before = row('events', ev)
const vBefore = version()
env.CONTENT_DB.db.exec("CREATE TRIGGER fail_version BEFORE UPDATE ON meta BEGIN SELECT RAISE(ABORT, 'forced failure'); END")
assert.equal((await admin.request('POST', `/api/events/${ev}/publish`)).status, 500)
env.CONTENT_DB.db.exec('DROP TRIGGER fail_version')
assert.deepEqual(row('events', ev), before)
assert.equal(version(), vBefore)
check('a Publish that fails halfway changes nothing (record and version in one D1 batch)')

await hit(admin, 'POST', `/api/events/${ev}/publish`)
const vLive = version()
assert.equal((await admin.request('POST', `/api/events/${ev2}/takedown`)).status, 400)
assert.equal((await hit(admin, 'POST', `/api/events/${ev}/takedown`)).state, 'taken_down')
r = row('events', ev)
assert.equal(r.state, 'taken_down')
assert.ok(r.published)
assert.notEqual(version(), vLive)
check('Turunkan takes a live event off the website (version changes) and keeps its last published copy')

assert.equal((await admin.request('DELETE', `/api/events/${ev2}`)).status, 400)
const vTrash = version()
await hit(admin, 'POST', `/api/events/${ev2}/trash`)
assert.equal(version(), vTrash) // never live: the website does not change
assert.equal((await admin.request('PUT', `/api/events/${ev2}`, { content: complete })).status, 400)
assert.equal((await admin.request('POST', `/api/events/${ev2}/publish`)).status, 400)
assert.equal((await hit(admin, 'POST', `/api/events/${ev2}/restore`)).state, 'draft')
await hit(admin, 'POST', `/api/events/${ev}/publish`)
const vLive2 = version()
await hit(admin, 'POST', `/api/events/${ev}/trash`)
assert.notEqual(version(), vLive2) // it was live
assert.equal((await hit(admin, 'POST', `/api/events/${ev}/restore`)).state, 'taken_down')
await hit(admin, 'POST', `/api/events/${ev2}/trash`)
await hit(admin, 'DELETE', `/api/events/${ev2}`)
assert.equal(row('events', ev2), undefined)
check('Trash, Pulihkan (Draft if never live, else Diturunkan) and Hapus permanen only from Trash')

await hit(admin, 'PUT', `/api/events/${ev}`, { content: { ...complete, summary: T('Preview EN', 'Pratinjau ID') } })
const pv = await hit(admin, 'POST', `/api/events/${ev}/preview`, { lang: 'en' })
assert.match(pv.path, /^\/en\/events\/talk-material\?preview=[\w-]{43}$/)
const anon = client(env)
const shown = await anon.request('GET', `/api/public/preview/${pv.token}`, undefined, { auth: false })
assert.equal(shown.status, 200)
assert.equal(shown.res.headers.get('x-robots-tag'), 'noindex, nofollow')
assert.equal(shown.data.kind, 'event')
assert.equal(shown.data.content.summary.id, 'Pratinjau ID') // the draft, not the live copy
env.CONTENT_DB.db.prepare('UPDATE previews SET expires_at = ? WHERE token = ?').run('2020-01-01T00:00:00.000Z', pv.token)
const expired = await anon.request('GET', `/api/public/preview/${pv.token}`, undefined, { auth: false })
assert.equal(expired.status, 404)
assert.equal(expired.data.error, 'expired')
assert.match((await hit(admin, 'POST', '/api/pages/careers/preview', {})).path, /^\/id\/careers\?preview=[\w-]{43}$/)
check('Preview: a private link to the draft for one hour, readable without a session, marked noindex')

// --- careers page and roles ---------------------------------------------------------------------------------------
const careersStart = await hit(admin, 'GET', '/api/pages/careers')
assert.equal(careersStart.saved, false)
assert.deepEqual(careersStart.draft, blankCareersPage())
await hit(admin, 'PUT', '/api/pages/careers', { content: blankCareersPage() })
const incomplete = await admin.request('POST', '/api/pages/careers/publish')
assert.equal(incomplete.status, 400)
assert.equal(incomplete.data.error, 'incomplete')
const firstSave = await hit(admin, 'PUT', '/api/pages/careers', { content: careersFull({ hero: heroId, benefit: benefitId }) })
assert.equal(firstSave.draft.departments[0].key, 'sales')
assert.equal(firstSave.draft.values.items[0].competencies[0].key, 'creative-thinking')
const careers = firstSave.draft
check('the careers page starts blank, refuses an incomplete Publish, and its save gives departments and competencies their keys')

const roleDraft = fillTx({ ...blankRole(), slug: 'material-consultant', title: T('Material Consultant'), department: 'sales', competencies: ['creative-thinking'] })
const { id: role } = await hit(admin, 'POST', '/api/roles', { content: roleDraft }, 201)
const early = await admin.request('POST', `/api/roles/${role}/publish`)
assert.equal(early.status, 400)
assert.deepEqual(early.data.issues.map((i) => i.field), ['department'])
const vCareers = version()
await hit(admin, 'POST', '/api/pages/careers/publish')
assert.notEqual(version(), vCareers)
assert.equal((await hit(admin, 'GET', '/api/pages/careers')).dirty, false)
await hit(admin, 'POST', `/api/roles/${role}/publish`)
assert.equal(row('roles', role).state, 'published')
assert.equal((await hit(admin, 'GET', '/api/roles')).items[0].department, 'sales')
check('a role goes live only once the careers page that defines its department is live')

const withoutSales = { ...careers, departments: [{ key: '', label: T('Design', 'Desain') }] }
const inUse = await admin.request('PUT', '/api/pages/careers', { content: withoutSales })
assert.equal(inUse.status, 409)
assert.equal(inUse.data.error, 'in_use')
assert.match(inUse.data.message, /Penjualan.*Material Consultant/)
const withoutCompetency = { ...careers, values: { ...careers.values, items: [{ ...careers.values.items[0], competencies: [] }] } }
assert.equal((await admin.request('PUT', '/api/pages/careers', { content: withoutCompetency })).status, 409)
await hit(admin, 'POST', `/api/roles/${role}/trash`)
await hit(admin, 'PUT', '/api/pages/careers', { content: withoutSales }) // a role in Trash does not hold it
assert.equal((await hit(admin, 'POST', `/api/roles/${role}/restore`)).state, 'taken_down')
await hit(admin, 'POST', `/api/roles/${role}/publish`) // still valid against the live careers page
const stale = await admin.request('POST', '/api/pages/careers/publish')
assert.equal(stale.status, 409)
assert.match(stale.data.message, /Material Consultant/)
check('a department or competency a role uses cannot be removed (Trash does not count); publishing the page rechecks live roles')

// --- events page --------------------------------------------------------------------------------------------------
const ep0 = blankEventsPage()
await hit(admin, 'PUT', '/api/pages/events', { content: ep0 })
assert.equal((await admin.request('POST', '/api/pages/events/publish')).status, 400)
const epFull = fillTx({ ...ep0, hero: { ...ep0.hero, photo: { id: eventsHeroId, alt: T(''), focus: { x: 50, y: 62 } } } })
await hit(admin, 'PUT', '/api/pages/events', { content: epFull })
await hit(admin, 'POST', '/api/pages/events/publish')
assert.equal((await admin.request('GET', '/api/pages/home')).status, 404)
check('the events page settings: save, an incomplete Publish refused, Publish')

// --- photos, overview, roles of the accounts ----------------------------------------------------------------------
for (const id of [posterId, docId, heroId, benefitId, eventsHeroId]) assert.equal((await admin.request('DELETE', `/api/media/${id}`)).status, 409, id)
const usedIn = (await hit(admin, 'GET', '/api/media')).items.find((m) => m.id === heroId).usedIn
assert.deepEqual(usedIn, [{ title: 'Halaman Careers', group: 'Careers', kind: 'page' }])
await hit(admin, 'DELETE', `/api/media/${spareId}`)
check('photos used by an event, its gallery and both page settings cannot be deleted; an unused one can')

await hit(admin, 'PUT', `/api/roles/${role}`, { content: { ...roleDraft, summary: T('Changed', 'Diubah') } })
const s = await hit(admin, 'GET', '/api/storage')
assert.equal(s.events.taken_down, 1)
assert.equal(s.roles.published, 1)
assert.equal(s.roles.changed, 1)
assert.deepEqual(s.pages, [
  { key: 'careers', saved: true, live: true, dirty: true },
  { key: 'events', saved: true, live: true, dirty: false },
])
check('the overview counts each state, live records with unpublished changes, and the two pages')

const { id: edEvent } = await hit(ed, 'POST', '/api/events', { content: { ...complete, slug: 'tur-editor' } }, 201)
await hit(ed, 'POST', `/api/events/${edEvent}/publish`)
await hit(ed, 'PUT', '/api/pages/events', { content: epFull })
await hit(ed, 'POST', `/api/events/${edEvent}/trash`)
await hit(ed, 'DELETE', `/api/events/${edEvent}`)
assert.equal(row('events', edEvent), undefined)
assert.equal((await ed.request('GET', '/api/users')).status, 403)
check('an Editor manages all content but not the accounts')

```

- [ ] **Step 2: Jalankan, pastikan gagal**

```bash
cd admin && node tests/test-content.mjs
```
Expected: 6 `PASS` checklist, lalu GAGAL di `content routes need a session…` (`/api/events` menjawab 404, bukan 401).

- [ ] **Step 3: Checkpoint** — `git status --short` (tanpa commit).

---

### Tugas 4: Skema, versi, dan preview

**Files:**
- Create: `admin/worker/schemas.ts`, `admin/worker/version.ts`, `admin/worker/preview.ts`, `shared/preview.ts`

- [ ] **Step 1: Tulis `admin/worker/schemas.ts`**

```ts
import { z } from 'zod'
import {
  APPLY_CHANNELS,
  ARRANGEMENTS,
  DATE_ISO,
  EVENT_FORMATS,
  EVENT_TYPES,
  JOB_TYPES,
  REGISTRATIONS,
  WIB_ISO,
  type CareersPage,
  type EventContent,
  type EventsPage,
  type RoleContent,
} from '../../shared/content'

/*
 * What the Worker accepts as a draft. A draft may be incomplete (empty texts, no poster yet): saving never blocks on
 * that, only Publish does (shared/checklist.ts). These schemas guard the shape, the lengths and the formats. They
 * live here and not in shared/ because the admin's Workers Build installs only admin/node_modules (zod).
 */

const str = (max: number) => z.string().max(max)
const tx = (max: number) => z.object({ en: str(max), id: str(max) })
const long = tx(8000)
/** '' or a web address */
const url = z.string().max(500).regex(/^(https?:\/\/\S+)?$/, 'Link harus diawali https://')
const mediaId = z.string().regex(/^([a-z0-9-]{1,80})?$/)
const focus = z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) })
const photo = z.object({ id: mediaId, alt: tx(300) })
const framed = z.object({ id: mediaId, alt: tx(300), focus })
const wib = z.string().regex(WIB_ISO, 'Tanggal dan jam belum lengkap.')
const key = z.string().max(60).regex(/^([a-z0-9]+(-[a-z0-9]+)*)?$/, 'Kunci tidak valid.')
const titled = z.object({ title: tx(200), text: tx(1200) })
const unique = (keys: string[]) => {
  const filled = keys.filter(Boolean)
  return new Set(filled).size === filled.length
}

export const slug = z
  .string()
  .min(1, 'Alamat halaman masih kosong: isi judulnya dulu.')
  .max(100)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Alamat halaman hanya boleh huruf kecil, angka, dan tanda minus.')

export const eventContent: z.ZodType<EventContent> = z.object({
  slug,
  type: z.enum(EVENT_TYPES),
  example: z.boolean(),
  startsAt: wib,
  endsAt: z.union([z.literal(''), wib]),
  dateOnly: z.boolean(),
  venue: z.object({ name: str(120), address: str(200), city: str(120), mapsUrl: url }),
  title: tx(160),
  summary: tx(400),
  about: long,
  sections: z.array(z.object({ title: tx(160), text: long, list: long })).max(12),
  poster: framed,
  gallery: z.array(photo).max(60),
  sessions: z.array(z.object({ name: str(160), startsAt: wib, endsAt: wib, format: z.enum(EVENT_FORMATS), speakers: z.array(str(120)).max(20) })).max(12),
  speakers: z.array(str(120)).max(20),
  hosts: z.array(z.object({ name: str(120), instagram: url, url })).max(10),
  registration: z.enum(REGISTRATIONS),
  lumaUrl: url,
  registrationUrl: url,
})

export const roleContent: z.ZodType<RoleContent> = z.object({
  slug,
  department: key,
  type: z.enum(JOB_TYPES),
  arrangement: z.enum(ARRANGEMENTS),
  location: str(120),
  posted: z.string().regex(DATE_ISO, 'Tanggal posting belum diisi.'),
  competencies: z.array(key.min(1)).max(8).refine(unique, 'Kompetensi dipilih dua kali.'),
  example: z.boolean(),
  title: tx(160),
  summary: tx(600),
  duties: long,
  qualifications: long,
})

export const careersPage: z.ZodType<CareersPage> = z
  .object({
    meta: z.object({ title: tx(120), description: tx(300) }),
    hero: z.object({ kicker: tx(80), title: tx(160), description: tx(400), cta: tx(60), photo: framed }),
    intro: z.object({ kicker: tx(80), title: tx(200), lead: tx(600), text: tx(1200), missionLabel: tx(80), missions: z.array(titled).max(10), teamLabel: tx(120), teamNote: tx(200) }),
    values: z.object({
      kicker: tx(80),
      title: tx(200),
      lead: tx(600),
      items: z.array(z.object({ letter: str(3), title: tx(160), behaviours: long, competencies: z.array(z.object({ key, name: str(80), text: tx(400) })).max(6) })).max(10),
    }),
    benefits: z.object({ kicker: tx(80), title: tx(200), lead: tx(600), photo: framed, items: z.array(titled).max(16), note: tx(300), example: z.boolean() }),
    process: z.object({ kicker: tx(80), title: tx(200), lead: tx(600), steps: z.array(titled).max(10) }),
    openings: z.object({ kicker: tx(80), title: tx(200), lead: tx(600), empty: titled }),
    open: z.object({ title: tx(160), text: tx(600), message: tx(400), subject: tx(160) }),
    departments: z.array(z.object({ key, label: tx(80) })).max(20),
    apply: z.object({
      channels: z.array(z.enum(APPLY_CHANNELS)).max(3),
      whatsapp: z.string().regex(/^(\d{8,15})?$/, 'Nomor WhatsApp: angka saja, diawali kode negara (62…).'),
      email: z.string().max(200).regex(/^([^\s@]+@[^\s@]+\.[^\s@]+)?$/, 'Email lamaran tidak valid.'),
      formUrl: url,
      message: tx(400),
      subject: tx(160),
    }),
  })
  .superRefine((p, ctx) => {
    if (!unique(p.departments.map((d) => d.key))) ctx.addIssue({ code: 'custom', path: ['departments'], message: 'Ada kunci departemen yang dobel.' })
    if (!unique(p.values.items.flatMap((v) => v.competencies.map((c) => c.key)))) ctx.addIssue({ code: 'custom', path: ['values'], message: 'Ada kunci kompetensi yang dobel.' })
    if (!unique(p.apply.channels)) ctx.addIssue({ code: 'custom', path: ['apply', 'channels'], message: 'Cara melamar dipilih dua kali.' })
  })

export const eventsPage: z.ZodType<EventsPage> = z.object({
  meta: z.object({ title: tx(120), description: tx(300) }),
  hero: z.object({ kicker: tx(80), title: tx(160), description: tx(400), photo: framed }),
  board: z.object({ kicker: tx(80), title: tx(160), empty: tx(200), emptyNote: tx(300) }),
  docs: z.object({ kicker: tx(80), title: tx(160) }),
  follow: z.object({ kicker: tx(80), heading: tx(200), message: tx(400) }),
  home: z.object({ title: tx(200), description: tx(1200) }),
})
```

- [ ] **Step 2: Tulis `admin/worker/version.ts`**

```ts
import { now, type Env } from './env'

/**
 * The statement that changes meta.version, the website's cache key, to put in the same D1 batch as the change it
 * announces (Publish, Turunkan, Trash of something live): both happen or neither. The random part keeps two
 * publishes within the same millisecond apart.
 */
export const bumpVersion = (env: Env) =>
  env.CONTENT_DB.prepare("UPDATE meta SET value = ? WHERE key = 'version'").bind(`${now()}.${crypto.randomUUID().slice(0, 8)}`)
```

- [ ] **Step 3: Tulis `shared/preview.ts`**

```ts
/*
 * A draft shown on the website through a private link (Preview in the dashboard). The admin Worker writes the
 * `previews` table; this reads one by its token, for the admin's public route now and the website in plan 3.
 */

export interface PreviewRecord {
  kind: 'event' | 'role' | 'page'
  /** the event or role slug, or the page key */
  ref: string
  content: unknown
  expires_at: string
}

/** The draft behind a token, or null when the token is unknown or past its hour. */
export async function readPreview(db: D1Database, token: string): Promise<PreviewRecord | null> {
  if (!/^[\w-]{20,100}$/.test(token)) return null
  const r = await db
    .prepare('SELECT kind, ref, content, expires_at FROM previews WHERE token = ? AND expires_at > ?')
    .bind(token, new Date().toISOString())
    .first<{ kind: PreviewRecord['kind']; ref: string; content: string; expires_at: string }>()
  return r ? { kind: r.kind, ref: r.ref, content: JSON.parse(r.content), expires_at: r.expires_at } : null
}
```

- [ ] **Step 4: Tulis `admin/worker/preview.ts`**

```ts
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
  if (kind === 'role') return `/${lang}/careers?preview=${token}#posisi-${ref}`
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
```

- [ ] **Step 5: Checkpoint** — `git status --short` (tanpa commit).

---

### Tugas 5: Route acara/lowongan dan pengaturan halaman

**Files:**
- Create: `admin/worker/content.ts`, `admin/worker/pages.ts`

- [ ] **Step 1: Tulis `admin/worker/pages.ts`**

```ts
import { Hono, type Context } from 'hono'
import type { z } from 'zod'
import { now, type AppEnv, type Env } from './env'
import { firstError } from './validate'
import { careersPage, eventsPage } from './schemas'
import { bumpVersion } from './version'
import { createPreview, langOf } from './preview'
import { careersPageIssues, eventsPageIssues, issuesMessage, type Issue } from '../../shared/checklist'
import { assignKeys, blankCareersPage, blankEventsPage, competencyKeys, type CareersPage, type EventsPage, type RoleContent } from '../../shared/content'

/*
 * The settings of the Events and Careers pages: one document each in `pages`, with a draft and a published copy like
 * events and roles, but only Simpan and Publish (no Turunkan, no Trash). A page never saved reads as the blank one.
 * Careers defines the departments and competencies roles point at by key: one still in use cannot be removed.
 */

export type PageKey = 'careers' | 'events'
type PageDoc = CareersPage | EventsPage
interface PageRow {
  key: PageKey
  draft: string
  published: string | null
  dirty: number
  updated_by: string | null
  updated_at: string
  published_at: string | null
}

const BLANK: Record<PageKey, () => PageDoc> = { careers: blankCareersPage, events: blankEventsPage }
const SCHEMA = { careers: careersPage, events: eventsPage } as Record<PageKey, z.ZodType<PageDoc>>
const ISSUES: Record<PageKey, (p: PageDoc) => Issue[]> = {
  careers: (p) => careersPageIssues(p as CareersPage),
  events: (p) => eventsPageIssues(p as EventsPage),
}

const pageRow = (env: Env, key: PageKey) => env.CONTENT_DB.prepare('SELECT * FROM pages WHERE key = ?').bind(key).first<PageRow>()

/** A page's settings as the dashboard edits them. */
export async function readPage(env: Env, key: PageKey) {
  const r = await pageRow(env, key)
  return {
    key,
    saved: !!r,
    draft: r ? (JSON.parse(r.draft) as PageDoc) : BLANK[key](),
    published: r?.published ? (JSON.parse(r.published) as PageDoc) : null,
    dirty: !!r?.dirty,
    updated_by: r?.updated_by ?? null,
    updated_at: r?.updated_at ?? null,
    published_at: r?.published_at ?? null,
  }
}

type Usage = { depts: Map<string, string[]>; comps: Map<string, string[]> }

/** Department and competency keys used by roles, with their titles: outside Trash (both copies), or only what is live. */
async function roleUsage(env: Env, liveOnly: boolean): Promise<Usage> {
  const sql = liveOnly
    ? "SELECT title, published AS a, NULL AS b FROM roles WHERE state = 'published'"
    : "SELECT title, draft AS a, published AS b FROM roles WHERE state != 'trashed'"
  const { results } = await env.CONTENT_DB.prepare(sql).all<{ title: string; a: string | null; b: string | null }>()
  const usage: Usage = { depts: new Map(), comps: new Map() }
  const add = (m: Map<string, string[]>, key: string | undefined, title: string) => {
    if (!key) return
    const list = m.get(key) ?? []
    if (!list.includes(title)) list.push(title)
    m.set(key, list)
  }
  for (const r of results)
    for (const json of [r.a, r.b]) {
      if (!json) continue
      const role = JSON.parse(json) as Partial<RoleContent>
      add(usage.depts, role.department, r.title)
      for (const k of role.competencies ?? []) add(usage.comps, k, r.title)
    }
  return usage
}

const deptName = (p: CareersPage | null, key: string) => {
  const d = p?.departments.find((x) => x.key === key)
  return d ? d.label.id || d.label.en || key : key
}
const compName = (p: CareersPage | null, key: string) => p?.values.items.flatMap((v) => v.competencies).find((c) => c.key === key)?.name || key

/**
 * The first department or competency a role uses that `next` no longer has, as the message to show. `known` limits
 * the check to keys the previous draft had (a save); without it every used key must be there (a Publish).
 */
function missingInUse(next: CareersPage, usage: Usage, names: CareersPage | null, who: string, known?: { depts: Set<string>; comps: Set<string> }) {
  const depts = new Set(next.departments.map((d) => d.key))
  const comps = new Set(competencyKeys(next))
  for (const [key, titles] of usage.depts)
    if (!depts.has(key) && (!known || known.depts.has(key))) return `Departemen “${deptName(names, key)}” masih dipakai ${who}: ${titles.join(', ')}. Ganti departemen lowongannya dulu.`
  for (const [key, titles] of usage.comps)
    if (!comps.has(key) && (!known || known.comps.has(key))) return `Kompetensi “${compName(names, key)}” masih dipakai ${who}: ${titles.join(', ')}. Lepaskan dari lowongannya dulu.`
  return null
}

export const pagesApi = new Hono<AppEnv>()

const keyOf = (c: Context<AppEnv>): PageKey | null => {
  const k = c.req.param('key')
  return k === 'careers' || k === 'events' ? k : null
}
const unknownPage = (c: Context<AppEnv>) => c.json({ error: 'not_found', message: 'Halaman tidak dikenal.' }, 404)

pagesApi.get('/:key', async (c) => {
  const key = keyOf(c)
  if (!key) return unknownPage(c)
  return c.json(await readPage(c.env, key))
})

pagesApi.put('/:key', async (c) => {
  const key = keyOf(c)
  if (!key) return unknownPage(c)
  const body = (await c.req.json().catch(() => null)) as { content?: unknown } | null
  const parsed = SCHEMA[key].safeParse(body?.content)
  if (!parsed.success) return c.json({ error: 'invalid', message: firstError(parsed.error) }, 400)
  const row = await pageRow(c.env, key)
  let doc: PageDoc = parsed.data
  if (key === 'careers') {
    const next = assignKeys(doc as CareersPage)
    const before = row ? (JSON.parse(row.draft) as CareersPage) : null
    const known = { depts: new Set(before?.departments.map((d) => d.key) ?? []), comps: new Set(before ? competencyKeys(before) : []) }
    const blocked = missingInUse(next, await roleUsage(c.env, false), before, 'lowongan', known)
    if (blocked) return c.json({ error: 'in_use', message: blocked }, 409)
    doc = next
  }
  const json = JSON.stringify(doc)
  const dirty = row?.published === json ? 0 : 1
  const at = now()
  await c.env.CONTENT_DB.prepare(
    'INSERT INTO pages (key, draft, dirty, updated_by, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(key) DO UPDATE SET draft = excluded.draft, dirty = excluded.dirty, updated_by = excluded.updated_by, updated_at = excluded.updated_at',
  )
    .bind(key, json, dirty, c.get('user').name, at)
    .run()
  return c.json({ updated_at: at, dirty: !!dirty, draft: doc })
})

pagesApi.post('/:key/publish', async (c) => {
  const key = keyOf(c)
  if (!key) return unknownPage(c)
  const row = await pageRow(c.env, key)
  if (!row) return c.json({ error: 'not_saved', message: 'Simpan pengaturan halaman ini dulu.' }, 400)
  const doc = JSON.parse(row.draft) as PageDoc
  const issues = ISSUES[key](doc)
  if (issues.length) return c.json({ error: 'incomplete', message: issuesMessage(issues), issues }, 400)
  if (key === 'careers') {
    const names = row.published ? (JSON.parse(row.published) as CareersPage) : (doc as CareersPage)
    const blocked = missingInUse(doc as CareersPage, await roleUsage(c.env, true), names, 'lowongan yang tayang')
    if (blocked) return c.json({ error: 'in_use', message: blocked }, 409)
  }
  const at = now()
  await c.env.CONTENT_DB.batch([
    c.env.CONTENT_DB.prepare('UPDATE pages SET published = draft, dirty = 0, published_at = ? WHERE key = ?').bind(at, key),
    bumpVersion(c.env),
  ])
  return c.json({ published_at: at })
})

pagesApi.post('/:key/preview', async (c) => {
  const key = keyOf(c)
  if (!key) return unknownPage(c)
  const page = await readPage(c.env, key)
  return c.json(await createPreview(c.env, 'page', key, JSON.stringify(page.draft), await langOf(c)))
})
```

- [ ] **Step 2: Tulis `admin/worker/content.ts`**

```ts
import { Hono, type Context } from 'hono'
import type { z } from 'zod'
import { now, type AppEnv, type Env } from './env'
import { isUniqueError } from './auth'
import { firstError } from './validate'
import { eventContent, roleContent } from './schemas'
import { bumpVersion } from './version'
import { createPreview, langOf } from './preview'
import { readPage } from './pages'
import { eventIssues, issuesMessage, roleIssues, type Issue } from '../../shared/checklist'
import type { CareersPage, EventContent, RecordState, RoleContent } from '../../shared/content'

/*
 * Events and roles share one life (spec "Alur konten"):
 *   Draft ──Publish──► Tayang ──Turunkan──► Diturunkan ──Publish──► Tayang;  any ──► Trash ──► Pulihkan / Hapus permanen
 * Saving changes only `draft`. Publish copies it to `published` and changes meta.version in one D1 batch, so a
 * failure halfway leaves both as they were. The address (slug) is fixed from the first Publish on, so a shared link
 * never breaks. There is no manual order: events sort by start, roles by the date they were posted.
 */

export type Kind = 'event' | 'role'
type Content = EventContent | RoleContent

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
}

/** The Indonesian title, for lists and search. */
const titleOf = (c: Content) => c.title.id.trim() || c.title.en.trim() || 'Tanpa judul'

export function contentRoutes(kind: Kind) {
  const { table, noun, schema, order, orderOf, cols } = CONFIG[kind]
  const app = new Hono<AppEnv>()

  const load = (env: Env, id: string) => env.CONTENT_DB.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(Number(id)).first<Row>()
  const notFound = (c: Context<AppEnv>) => c.json({ error: 'not_found', message: `${noun} tidak ditemukan.` }, 404)
  const inTrash = (c: Context<AppEnv>) => c.json({ error: 'trashed', message: `${noun} ini ada di Trash. Pulihkan dulu.` }, 400)
  const taken = (c: Context<AppEnv>, slug: string) => c.json({ error: 'taken', message: `Alamat “${slug}” sudah dipakai ${noun.toLowerCase()} lain. Ganti alamatnya.` }, 409)
  const parse = async (c: Context<AppEnv>) => schema.safeParse(((await c.req.json().catch(() => null)) as { content?: unknown } | null)?.content)
  const slugTaken = async (env: Env, slug: string, id: number | null) => !!(await env.CONTENT_DB.prepare(`SELECT 1 FROM ${table} WHERE slug = ? AND id IS NOT ?`).bind(slug, id).first())
  const issuesOf = async (env: Env, content: Content): Promise<Issue[]> =>
    kind === 'event' ? eventIssues(content as EventContent) : roleIssues(content as RoleContent, (await readPage(env, 'careers')).published as CareersPage | null)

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
    const issues = await issuesOf(c.env, JSON.parse(r.draft) as Content)
    if (issues.length) return c.json({ error: 'incomplete', message: issuesMessage(issues), issues }, 400)
    // "Tayang sejak": kept while it stays live, a new date when it comes back
    const publishedAt = r.state === 'published' && r.published_at ? r.published_at : now()
    await c.env.CONTENT_DB.batch([
      c.env.CONTENT_DB.prepare(`UPDATE ${table} SET state = 'published', published = draft, dirty = 0, published_at = ? WHERE id = ?`).bind(publishedAt, r.id),
      bumpVersion(c.env),
    ])
    return c.json({ published_at: publishedAt })
  })

  app.post('/:id/takedown', async (c) => {
    const r = await load(c.env, c.req.param('id'))
    if (!r) return notFound(c)
    if (r.state !== 'published') return c.json({ error: 'not_live', message: `Hanya ${noun.toLowerCase()} yang sedang tayang yang bisa diturunkan.` }, 400)
    await c.env.CONTENT_DB.batch([c.env.CONTENT_DB.prepare(`UPDATE ${table} SET state = 'taken_down' WHERE id = ?`).bind(r.id), bumpVersion(c.env)])
    return c.json({ state: 'taken_down' })
  })

  app.post('/:id/trash', async (c) => {
    const r = await load(c.env, c.req.param('id'))
    if (!r) return notFound(c)
    if (r.state === 'trashed') return c.json({ state: 'trashed' })
    const statements = [c.env.CONTENT_DB.prepare(`UPDATE ${table} SET state = 'trashed', trashed_at = ? WHERE id = ?`).bind(now(), r.id)]
    if (r.state === 'published') statements.push(bumpVersion(c.env)) // it leaves the website
    await c.env.CONTENT_DB.batch(statements)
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
    await c.env.CONTENT_DB.prepare(`DELETE FROM ${table} WHERE id = ?`).bind(r.id).run()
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
```

- [ ] **Step 3: Checkpoint** — `git status --short` (tanpa commit).

---

### Tugas 6: Pasang route, angka ringkasan, jalankan uji

**Files:**
- Modify: `admin/worker/index.ts`, `admin/worker/storage.ts`

- [ ] **Step 1: Pasang route di `admin/worker/index.ts`**

```bash
python - <<'EOF'
import sys; sys.path.insert(0, '/tmp'); from sj_edit import edit
edit('admin/worker/index.ts', [
("""import { storageApi } from './storage'
""", """import { storageApi } from './storage'
import { contentRoutes } from './content'
import { pagesApi } from './pages'
import { publicApi } from './preview'
"""),
(""" * (static assets, single-page app). Every /api route but sign-in needs a session.
""", """ * (static assets, single-page app). Every /api route but sign-in and /api/public (preview links) needs a session.
"""),
("""api.route('/auth', auth)
for (const path of ['/media/*', '/storage/*', '/users/*']) api.use(path, requireUser)
api.route('/media', mediaApi)
api.route('/storage', storageApi)
api.route('/users', users)
""", """api.route('/auth', auth)
api.route('/public', publicApi)
for (const path of ['/media/*', '/storage/*', '/users/*', '/events/*', '/roles/*', '/pages/*']) api.use(path, requireUser)
api.route('/media', mediaApi)
api.route('/storage', storageApi)
api.route('/users', users)
api.route('/events', contentRoutes('event'))
api.route('/roles', contentRoutes('role'))
api.route('/pages', pagesApi)
"""),
])
EOF
```

- [ ] **Step 2: Angka "ada perubahan" dan status halaman di `admin/worker/storage.ts`**

```bash
python - <<'EOF'
import sys; sys.path.insert(0, '/tmp'); from sj_edit import edit
edit('admin/worker/storage.ts', [
("""/* The overview's numbers: how full each database and bucket is, and how many events and roles stand where. */""",
"""/*
 * The overview's numbers: how full each database and bucket is, how many events and roles stand where (and how many
 * live ones have changes not yet published), and whether the two page settings are saved, live and changed.
 */"""),
("""async function counts(env: Env, table: 'events' | 'roles') {
  const { results } = await env.CONTENT_DB.prepare(`SELECT state, COUNT(*) AS n FROM ${table} GROUP BY state`).all<{ state: RecordState; n: number }>()
  const out: Record<RecordState, number> = { draft: 0, published: 0, taken_down: 0, trashed: 0 }
  for (const r of results) out[r.state] = r.n
  return out
}
""", """async function counts(env: Env, table: 'events' | 'roles') {
  const { results } = await env.CONTENT_DB.prepare(`SELECT state, COUNT(*) AS n, COALESCE(SUM(dirty), 0) AS d FROM ${table} GROUP BY state`).all<{ state: RecordState; n: number; d: number }>()
  const out: Record<RecordState | 'changed', number> = { draft: 0, published: 0, taken_down: 0, trashed: 0, changed: 0 }
  for (const r of results) {
    out[r.state] = r.n
    if (r.state === 'published') out.changed = r.d
  }
  return out
}

/** Both page settings: saved at all, live, and with changes not yet published. */
async function pageStates(env: Env) {
  const { results } = await env.CONTENT_DB.prepare('SELECT key, dirty, published IS NOT NULL AS live FROM pages').all<{ key: string; dirty: number; live: number }>()
  return (['careers', 'events'] as const).map((key) => {
    const r = results.find((x) => x.key === key)
    return { key, saved: !!r, live: !!r?.live, dirty: !!r?.dirty }
  })
}
"""),
("""  const [auth, content, media, files, events, roles] = await Promise.all([""", """  const [auth, content, media, files, events, roles, pages] = await Promise.all(["""),
("""    counts(c.env, 'roles'),
  ])""", """    counts(c.env, 'roles'),
    pageStates(c.env),
  ])"""),
("""    events,
    roles,
    quota: QUOTA,""", """    events,
    roles,
    pages,
    quota: QUOTA,"""),
])
EOF
```

- [ ] **Step 3: Jalankan semua uji**

```bash
cd admin && npm test
```
Expected: `23 checks passed` lalu 22 baris `PASS` dan `22 checks passed`. Satu log `Error: forced failure` (dari `console.error` di `onError`) muncul sebelum `PASS a Publish that fails halfway…`; itu disengaja.

- [ ] **Step 4: Type-check Worker**

```bash
cd admin && npx tsc -p tsconfig.worker.json --noEmit
```
Expected: tanpa keluaran (lolos).

- [ ] **Step 5: Checkpoint** — `git status --short` (tanpa commit). Baru: `shared/preview.ts`, `admin/worker/{schemas,version,preview,content,pages}.ts`; berubah: `admin/worker/{index,storage}.ts`, `admin/tests/test-content.mjs`.

---

## Grup C — Dasar dashboard

### Tugas 7: Tipe, label, reveal, aksi, dan hook editor

**Files:**
- Modify: `admin/src/lib/types.ts` (ditulis ulang)
- Create: `admin/src/lib/labels.ts`, `admin/src/lib/reveal.ts`, `admin/src/lib/actions.tsx`, `admin/src/lib/useRecordEditor.ts`, `admin/src/lib/usePageEditor.ts`

File baru di dashboard ditulis LF (seperti `App.tsx` dan `types.ts`).

- [ ] **Step 1: Tulis ulang `admin/src/lib/types.ts`**

```ts
import type { RecordState } from '../../../shared/content'

export type Kind = 'event' | 'role'

/** GET /api/events or /api/roles: one row of the list. */
export interface ListItem {
  id: number
  slug: string
  state: RecordState
  /** the Indonesian title */
  title: string
  dirty: number
  updated_by: string | null
  updated_at: string
  published_at: string | null
  ever_published: number
  type: string | null
  example: number | null
  /** events */
  starts_at?: string
  poster?: string | null
  /** roles */
  posted?: string
  department?: string | null
  /** roles: the competency keys of the draft, as JSON text */
  competencies?: string | null
}

/** GET /api/events/:id or /api/roles/:id */
export interface ContentRecord<T> {
  id: number
  slug: string
  state: RecordState
  dirty: number
  created_by: string | null
  updated_by: string | null
  created_at: string
  updated_at: string
  published_at: string | null
  draft: T
  published: T | null
}

/** GET /api/pages/:key */
export interface PageRecord<T> {
  key: 'careers' | 'events'
  saved: boolean
  draft: T
  published: T | null
  dirty: boolean
  updated_by: string | null
  updated_at: string | null
  published_at: string | null
}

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

/** How many records stand where; `changed` = live with changes not yet published. */
export type Counts = { [k in RecordState]: number } & { changed: number }

/** GET /api/storage */
export interface Storage {
  databases: { name: string; bytes: number; limit: number }[]
  buckets: { name: string; bytes: number; objects: number }[]
  events: Counts
  roles: Counts
  pages: { key: 'careers' | 'events'; saved: boolean; live: boolean; dirty: boolean }[]
  /** bytes the total is measured against (R2's free 10 GB) */
  quota: number
}
```

- [ ] **Step 2: Tulis `admin/src/lib/labels.ts`**

```ts
import type { ApplyChannel, Arrangement, EventFormat, EventType, JobType, Registration } from '../../../shared/content'
import type { Kind } from './types'

/** Per module: its API path, its dashboard route, the words for it, and its page on the website. */
export const KINDS: Record<Kind, { api: string; route: string; noun: string; newLabel: string; site: (slug: string) => string }> = {
  event: { api: '/events', route: '/events', noun: 'Acara', newLabel: 'Acara baru', site: (slug) => `/id/events/${slug}` },
  role: { api: '/roles', route: '/careers', noun: 'Lowongan', newLabel: 'Lowongan baru', site: (slug) => `/id/careers#posisi-${slug}` },
}

/* The dashboard's own words for the fixed choices (the website's are in its dictionaries). */
export const EVENT_TYPE_LABEL: Record<EventType, string> = { talk: 'Talk', workshop: 'Workshop', exhibition: 'Pameran', tour: 'Tur' }
export const EVENT_FORMAT_LABEL: Record<EventFormat, string> = { offline: 'Offline (di lokasi)', online: 'Online', hybrid: 'Hybrid' }
export const REGISTRATION_LABEL: Record<Registration, string> = { soon: 'Segera dibuka', open: 'Dibuka', full: 'Penuh', closed: 'Ditutup' }
export const JOB_TYPE_LABEL: Record<JobType, string> = { fullTime: 'Penuh waktu', partTime: 'Paruh waktu', internship: 'Magang' }
export const ARRANGEMENT_LABEL: Record<Arrangement, string> = { onsite: 'Di showroom', field: 'Lapangan', hybrid: 'Hybrid' }
export const CHANNEL_LABEL: Record<ApplyChannel, string> = { whatsapp: 'WhatsApp', email: 'Email', form: 'Google Form' }

/** A Kumo Select's items from a list of keys and their labels, in list order. */
export const options = <K extends string>(keys: readonly K[], label: Record<K, string>) => Object.fromEntries(keys.map((k) => [k, label[k]])) as Record<K, string>
```

- [ ] **Step 3: Tulis `admin/src/lib/reveal.ts`**

```ts
import type { Lang } from '../../../shared/content'
import type { Issue } from '../../../shared/checklist'

/*
 * A checklist row pressed: bring the user to its field. Fields carry data-field="<path>", the same dot path the
 * checklist reports ("title", "poster.alt", "sessions.0"); the closest one on screen wins, so "values.items.2.title"
 * still lands on the value's card if the field itself is not found. The language tab switches to the empty language.
 */

function targetOf(field: string): HTMLElement | null {
  for (let f = field; f; f = f.includes('.') ? f.slice(0, f.lastIndexOf('.')) : '') {
    const el = document.querySelector<HTMLElement>(`[data-field="${CSS.escape(f)}"]`)
    if (el) return el
  }
  return null
}

/** Scroll to the field, focus it and mark it for a moment. Returns the language switched to, if any. */
export function reveal(issue: Issue, lang: Lang, setLang: (l: Lang) => void): Lang | null {
  const to = issue.langs.length && !issue.langs.includes(lang) ? issue.langs[0] : null
  if (to) setLang(to)
  // after the language switch has rendered
  window.setTimeout(() => {
    const el = targetOf(issue.field)
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const input = el.matches('input, textarea') ? el : (el.querySelector<HTMLElement>('input:not([type=hidden]), textarea') ?? el.querySelector<HTMLElement>('button'))
    input?.focus({ preventScroll: true })
    // one field marked at a time: the one just asked for
    document.querySelectorAll('.reveal-missing').forEach((other) => other.classList.remove('reveal-missing'))
    void el.offsetWidth // restart the mark when the same field is asked for twice
    el.classList.add('reveal-missing')
    window.setTimeout(() => el.classList.remove('reveal-missing'), 1800)
  }, 60)
  return to
}
```

- [ ] **Step 4: Tulis `admin/src/lib/actions.tsx`**

```tsx
import { useState } from 'react'
import type { Lang } from '../../../shared/content'
import { useConfirm } from '../components/Confirm'
import { PreviewDialog } from '../components/PreviewDialog'
import { useToasts } from '../components/Toaster'
import { PUBLIC_SITE } from '../layout/Shell'
import { api, ApiError } from './api'
import { KINDS } from './labels'
import type { Kind } from './types'
import { mutate } from './useFetch'

/*
 * What can be done to an event or a role, from its list row or its editor, with the confirmations and toasts that
 * go with it. Each returns the server's answer when it went through, null or false when not.
 */
export function useContentActions(kind: Kind) {
  const toasts = useToasts()
  const { confirm, dialog: confirmDialog } = useConfirm()
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const { api: base, noun } = KINDS[kind]
  const isRole = kind === 'role'
  const dialog = (
    <>
      {confirmDialog}
      <PreviewDialog url={previewUrl} onClose={() => setPreviewUrl(null)} />
    </>
  )

  const refresh = () => {
    mutate(base)
    mutate('/storage')
  }
  const fail = (e: unknown, title = 'Gagal') => toasts.add({ title, description: (e as ApiError).message, variant: 'error' })

  async function run(path: string, method: string, ok: { title: string; description?: string }, failTitle?: string) {
    try {
      const r = await api<Record<string, unknown>>(path, { method })
      toasts.add({ ...ok, variant: 'success' })
      refresh()
      return r
    } catch (e) {
      fail(e, failTitle)
      return null
    }
  }

  return {
    dialog,
    publish: (id: number, title: string) =>
      run(`${base}/${id}/publish`, 'POST', { title: `${noun} sudah di-publish`, description: `“${title}” sudah tampil di website.` }, 'Belum bisa di-publish'),

    takedown: async (id: number, title: string) =>
      (await confirm({
        title: `Turunkan “${title}”?`,
        body: isRole
          ? 'Lowongan yang sudah terisi cukup diturunkan, tidak perlu dihapus. Lowongan ini hilang dari website tapi tetap tersimpan di sini dan bisa di-publish lagi.'
          : 'Acara ini hilang dari website tapi tetap tersimpan di sini dan bisa di-publish lagi kapan saja.',
        action: 'Turunkan',
      })) && run(`${base}/${id}/takedown`, 'POST', { title: `${noun} diturunkan`, description: `“${title}” tidak lagi tampil di website.` }),

    trash: async (id: number, title: string, live: boolean) =>
      (await confirm({
        title: `Pindahkan “${title}” ke Trash?`,
        body: live ? `${noun} ini sedang tayang dan akan langsung hilang dari website. Dari Trash masih bisa dipulihkan.` : 'Dari Trash masih bisa dipulihkan.',
        action: 'Pindahkan ke Trash',
        danger: live,
      })) && run(`${base}/${id}/trash`, 'POST', { title: 'Dipindahkan ke Trash', description: `“${title}”` }),

    restore: (id: number, title: string) => run(`${base}/${id}/restore`, 'POST', { title: 'Dipulihkan', description: `“${title}” kembali ke daftar dan belum tampil di website.` }),

    remove: async (id: number, title: string) =>
      (await confirm({ title: `Hapus permanen “${title}”?`, body: 'Ini tidak bisa dibatalkan. Foto-fotonya tetap ada di Media.', action: 'Hapus permanen', danger: true })) &&
      run(`${base}/${id}`, 'DELETE', { title: 'Dihapus permanen', description: `“${title}”` }),

    /** Opens the draft over the dashboard: the website page, showing this draft, in the language being edited. */
    preview: async (id: number, lang: Lang = 'id') => {
      try {
        const r = await api<{ path: string }>(`${base}/${id}/preview`, { body: { lang } })
        setPreviewUrl(PUBLIC_SITE + r.path)
      } catch (e) {
        fail(e)
      }
    },
  }
}
```

- [ ] **Step 5: Tulis `admin/src/lib/useRecordEditor.ts`**

```ts
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useBlocker, useNavigate } from 'react-router'
import type { RecordState } from '../../../shared/content'
import type { Issue } from '../../../shared/checklist'
import { useToasts } from '../components/Toaster'
import { api, ApiError } from './api'
import { KINDS } from './labels'
import type { ContentRecord, Kind } from './types'
import { mutate } from './useFetch'

type Meta<T> = Omit<ContentRecord<T>, 'draft'>

/*
 * The editing life of one event or role (adapted from Kadanglabo).
 * - Changes stay on the page until "Simpan draft" or "Publish" (saved, then put live). Nothing is saved behind the
 *   user's back.
 * - Leaving with unsaved changes is held: the leave dialog offers to stay, discard, save as draft or save and publish.
 * - `check` is the Worker's publish checklist (shared/checklist.ts), run here as the user types.
 * The editor page keys this by id, so /events/new and /events/12 never share state.
 */
export function useRecordEditor<T extends { slug: string }>(kind: Kind, id: string | undefined, blank: () => T, check: (d: T) => Issue[]) {
  const navigate = useNavigate()
  const toasts = useToasts()
  const { api: base, route } = KINDS[kind]
  const isNew = !id || id === 'new'

  const [draft, setDraftState] = useState<T | null>(() => (isNew ? blank() : null))
  const [meta, setMeta] = useState<Meta<T> | null>(null)
  const [error, setError] = useState<ApiError | null>(null)
  const [unsaved, setUnsaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const latest = useRef<T | null>(draft)
  const version = useRef(0)
  const issues = useMemo(() => (draft ? check(draft) : []), [draft, check])

  useEffect(() => {
    if (isNew) return
    let gone = false
    api<ContentRecord<T>>(`${base}/${id}`)
      .then((r) => {
        if (gone) return
        const { draft: d, ...m } = r
        setDraftState(d)
        latest.current = d
        setMeta(m)
        setSavedAt(r.updated_at)
      })
      .catch((e) => !gone && setError(e))
    return () => {
      gone = true
    }
  }, [base, id, isNew])

  const save = useCallback(
    async (opts: { quiet?: boolean } = {}) => {
      const d = latest.current
      if (!d) return false
      const v = version.current
      setSaving(true)
      try {
        if (isNew) {
          const r = await api<{ id: number }>(base, { body: { content: d } })
          setUnsaved(false)
          setSaveError(null)
          mutate(base)
          mutate('/storage')
          toasts.add({ title: 'Draft tersimpan', description: 'Belum tampil di website sampai di-publish.', variant: 'success' })
          navigate(`${route}/${r.id}`, { replace: true })
          return true
        }
        const r = await api<{ updated_at: string; dirty: boolean }>(`${base}/${id}`, { method: 'PUT', body: { content: d } })
        if (v === version.current) setUnsaved(false)
        setSavedAt(r.updated_at)
        setSaveError(null)
        setMeta((m) => (m ? { ...m, slug: d.slug, dirty: r.dirty ? 1 : 0, updated_at: r.updated_at } : m))
        mutate(base)
        mutate('/storage')
        return true
      } catch (e) {
        const msg = (e as ApiError).message
        setSaveError(msg)
        if (!opts.quiet) toasts.add({ title: 'Belum tersimpan', description: msg, variant: 'error' })
        return false
      } finally {
        setSaving(false)
      }
    },
    [base, id, isNew, navigate, route, toasts],
  )

  /** Change the draft (a function of the current one); saved when Simpan draft or Publish is pressed. */
  const update = useCallback((fn: (d: T) => T) => {
    setDraftState((d) => {
      if (!d) return d
      const next = fn(d)
      latest.current = next
      return next
    })
    version.current++
    setUnsaved(true)
  }, [])

  // closing the tab with unsaved work
  useEffect(() => {
    if (!unsaved) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved])
  // leaving inside the dashboard with unsaved changes: held until the leave dialog decides (LeaveDialog)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => unsaved && currentLocation.pathname !== nextLocation.pathname && !(isNew && nextLocation.pathname.startsWith(`${route}/`)),
  )

  /** Save, then put live (the leave dialog's "Simpan & Publish"). True when it went through. */
  const publish = useCallback(async () => {
    if (isNew) return false
    if (unsaved && !(await save())) return false
    try {
      const r = await api<{ published_at: string }>(`${base}/${id}/publish`, { method: 'POST' })
      setMeta((m) => (m ? { ...m, state: 'published', published_at: r.published_at, dirty: 0, published: latest.current } : m))
      mutate(base)
      mutate('/storage')
      toasts.add({ title: 'Sudah di-publish', description: 'Perubahannya sudah tampil di website.', variant: 'success' })
      return true
    } catch (e) {
      toasts.add({ title: 'Belum bisa di-publish', description: (e as ApiError).message, variant: 'error' })
      return false
    }
  }, [base, id, isNew, save, toasts, unsaved])

  const setState = (state: RecordState, extra: Partial<Meta<T>> = {}) => setMeta((m) => (m ? { ...m, state, ...extra } : m))

  return { draft, update, meta, setState, error, unsaved, saving, savedAt, saveError, issues, save, publish, isNew, blocker }
}
```

- [ ] **Step 6: Tulis `admin/src/lib/usePageEditor.ts`**

```ts
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useBlocker } from 'react-router'
import type { Lang } from '../../../shared/content'
import type { Issue } from '../../../shared/checklist'
import { useToasts } from '../components/Toaster'
import { PUBLIC_SITE } from '../layout/Shell'
import { api, ApiError } from './api'
import type { PageRecord } from './types'
import { mutate, useFetch } from './useFetch'

/*
 * The settings of one website page (Careers or Events): one document, Simpan draft and Publish only. Like the
 * record editor, nothing is saved behind the user's back and leaving with unsaved changes is held. A save answers
 * with the draft as stored (new departments and competencies get their keys there), which replaces the form unless
 * the user typed meanwhile.
 */
export function usePageEditor<T>(key: 'careers' | 'events', check: (p: T) => Issue[]) {
  const toasts = useToasts()
  const path = `/pages/${key}`
  const { data, error } = useFetch<PageRecord<T>>(path)
  const [record, setRecord] = useState<PageRecord<T> | null>(null)
  const [draft, setDraft] = useState<T | null>(null)
  const [unsaved, setUnsaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const latest = useRef<T | null>(null)
  const version = useRef(0)
  const issues = useMemo(() => (draft ? check(draft) : []), [draft, check])

  // the first answer fills the form; later reloads of the same path never overwrite what is being typed
  useEffect(() => {
    if (!data || latest.current) return
    setRecord(data)
    setDraft(data.draft)
    latest.current = data.draft
  }, [data])

  const update = useCallback((fn: (d: T) => T) => {
    setDraft((d) => {
      if (d === null) return d
      const next = fn(d)
      latest.current = next
      return next
    })
    version.current++
    setUnsaved(true)
  }, [])

  const save = useCallback(async () => {
    const d = latest.current
    if (!d) return false
    const v = version.current
    setSaving(true)
    try {
      const r = await api<{ updated_at: string; dirty: boolean; draft: T }>(path, { method: 'PUT', body: { content: d } })
      if (v === version.current) {
        setDraft(r.draft)
        latest.current = r.draft
        setUnsaved(false)
      }
      setRecord((x) => (x ? { ...x, saved: true, draft: r.draft, dirty: r.dirty, updated_at: r.updated_at } : x))
      mutate(path)
      mutate('/storage')
      toasts.add({ title: 'Draft tersimpan', description: 'Belum tampil di website sampai di-publish.', variant: 'success' })
      return true
    } catch (e) {
      toasts.add({ title: 'Belum tersimpan', description: (e as ApiError).message, variant: 'error' })
      return false
    } finally {
      setSaving(false)
    }
  }, [path, toasts])

  const publish = useCallback(async () => {
    if (unsaved && !(await save())) return false
    setPublishing(true)
    try {
      const r = await api<{ published_at: string }>(`${path}/publish`, { method: 'POST' })
      setRecord((x) => (x ? { ...x, saved: true, published: latest.current, dirty: false, published_at: r.published_at } : x))
      mutate(path)
      mutate('/storage')
      toasts.add({ title: 'Sudah di-publish', description: 'Halaman di website sudah memakai pengaturan ini.', variant: 'success' })
      return true
    } catch (e) {
      toasts.add({ title: 'Belum bisa di-publish', description: (e as ApiError).message, variant: 'error' })
      return false
    } finally {
      setPublishing(false)
    }
  }, [path, save, toasts, unsaved])

  /** The draft on the website page, in the language being edited (saved first). */
  const preview = useCallback(
    async (lang: Lang) => {
      if (unsaved && !(await save())) return
      try {
        const r = await api<{ path: string }>(`${path}/preview`, { body: { lang } })
        setPreviewUrl(PUBLIC_SITE + r.path)
      } catch (e) {
        toasts.add({ title: 'Gagal', description: (e as ApiError).message, variant: 'error' })
      }
    },
    [path, save, toasts, unsaved],
  )

  const undo = () => {
    if (!record) return
    setDraft(record.draft)
    latest.current = record.draft
    version.current++
    setUnsaved(false)
  }

  useEffect(() => {
    if (!unsaved) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved])
  const blocker = useBlocker(({ currentLocation, nextLocation }) => unsaved && currentLocation.pathname !== nextLocation.pathname)

  /** What LeaveDialog needs. */
  const leave = { blocker, isNew: false, meta: { state: record?.published ? 'published' : 'draft' }, save, publish }

  return { record, draft, update, unsaved, saving, publishing, issues, save, publish, preview, previewUrl, closePreview: () => setPreviewUrl(null), undo, leave, error }
}
```

- [ ] **Step 7: Checkpoint** — `git status --short` (tanpa commit). File ini belum bisa di-build sendiri karena memakai komponen dari Tugas 8–9; build dijalankan di Tugas 9.

---

### Tugas 8: Komponen salinan dan komponen form baru

**Files:**
- Create (salin dari Kadanglabo): `admin/src/components/StateBadge.tsx`, `LeaveDialog.tsx`, `PreviewDialog.tsx`, `SaveBar.tsx`
- Create: `admin/src/components/Repeater.tsx`, `admin/src/components/FocusField.tsx`, `admin/src/components/PhotoList.tsx`
- Modify: `admin/src/components/Fields.tsx`, `admin/src/components/ImageSlot.tsx`

- [ ] **Step 1: Salin empat komponen dan sesuaikan teksnya**

```bash
K=/d/Project/Custompedia/Kadanglabo/admin
cp $K/src/components/StateBadge.tsx $K/src/components/LeaveDialog.tsx $K/src/components/PreviewDialog.tsx $K/src/components/SaveBar.tsx admin/src/components/
python - <<'EOF'
import sys; sys.path.insert(0, '/tmp'); from sj_edit import edit
edit('admin/src/components/StateBadge.tsx', [('/** Where a project or article stands;', '/** Where an event or role stands;')])
edit('admin/src/components/LeaveDialog.tsx', [("{live ? 'Simpan & perbarui website' : 'Simpan & tayangkan'}", "{live ? 'Simpan & Publish perubahan' : 'Simpan & Publish'}")])
edit('admin/src/components/PreviewDialog.tsx', [('Versi draft, hanya terlihat di sini', 'Pratinjau draft · link berlaku 1 jam')])
edit('admin/src/components/SaveBar.tsx', [("action = 'Simpan & tayangkan'", "action = 'Simpan draft'")])
EOF
grep -n "import" admin/src/components/{StateBadge,LeaveDialog,PreviewDialog,SaveBar}.tsx
```
Expected: impor hanya dari `react`, `react-router`, `@cloudflare/kumo`, `@phosphor-icons/react`, dan `../../../shared/content` (semuanya sudah ada di Sajiwa).

- [ ] **Step 2: Tulis `admin/src/components/Repeater.tsx`**

```tsx
import type { ReactNode } from 'react'
import { Button } from '@cloudflare/kumo'
import { ArrowDown, ArrowUp, Plus, Trash } from '@phosphor-icons/react'

/*
 * A list filled item by item (sessions, hosts, missions, IDEAS values, departments…): each item a card with its
 * number, a title, Up / Down to reorder and a remove button. `locked(item)` says why an item cannot be removed (a
 * department a role still uses); its button is then disabled with that reason as the tooltip. Each card carries
 * data-field="<field>.<index>" for the checklist.
 */
export function Repeater<T>({
  items,
  onChange,
  render,
  blank,
  add,
  title,
  field,
  locked,
  max,
}: {
  items: T[]
  onChange: (items: T[]) => void
  render: (item: T, set: (v: T) => void, index: number) => ReactNode
  blank: () => T
  add: string
  title: (item: T, index: number) => ReactNode
  field?: string
  locked?: (item: T) => string | null
  max?: number
}) {
  const move = (i: number, by: number) => {
    const next = [...items]
    const [x] = next.splice(i, 1)
    next.splice(i + by, 0, x)
    onChange(next)
  }
  return (
    <div className="grid gap-3" data-field={field}>
      {items.map((item, i) => {
        const why = locked?.(item) ?? null
        return (
          <div key={i} data-field={field ? `${field}.${i}` : undefined} className="min-w-0 rounded-lg bg-kumo-base ring-1 ring-kumo-line">
            <div className="flex items-center gap-1.5 border-b border-kumo-hairline py-1.5 pl-3 pr-1.5">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-kumo-recessed text-xs font-semibold text-kumo-default">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate pl-1 text-sm font-medium text-kumo-strong">{title(item, i)}</span>
              <Button variant="ghost" size="sm" shape="square" aria-label="Naikkan" title="Naikkan" icon={<ArrowUp size={15} />} disabled={i === 0} onClick={() => move(i, -1)} />
              <Button variant="ghost" size="sm" shape="square" aria-label="Turunkan urutan" title="Turunkan urutan" icon={<ArrowDown size={15} />} disabled={i === items.length - 1} onClick={() => move(i, 1)} />
              <Button
                variant="ghost"
                size="sm"
                shape="square"
                aria-label={why ? `Tidak bisa dihapus: ${why}` : 'Hapus'}
                title={why ?? 'Hapus'}
                icon={<Trash size={15} />}
                disabled={!!why}
                onClick={() => onChange(items.filter((_, j) => j !== i))}
              />
            </div>
            <div className="grid min-w-0 gap-4 p-3 sm:p-4">{render(item, (v) => onChange(items.map((x, j) => (j === i ? v : x))), i)}</div>
          </div>
        )
      })}
      {(!max || items.length < max) && (
        <Button variant="secondary" icon={Plus} className="justify-self-start" onClick={() => onChange([...items, blank()])}>
          {add}
        </Button>
      )}
    </div>
  )
}
```

- [ ] **Step 3: Tulis `admin/src/components/FocusField.tsx`**

```tsx
import type { KeyboardEvent, PointerEvent } from 'react'
import { Crosshair } from '@phosphor-icons/react'
import { objectPosition, type FramedPhoto, type Focus } from '../../../shared/content'
import { FieldShell, TxField } from './Fields'
import { ImageSlot } from './ImageSlot'
import { mediaUrl, useMediaMap } from './Thumb'

/*
 * The focal point of a photo the website crops (event poster 4:5, page heroes): click the spot that must stay in
 * view, or move it with the arrow keys (Shift for bigger steps). Next to it, the crop as the website shows it.
 */
export function FocusField({ id, value, onChange, aspect }: { id: string; value: Focus; onChange: (f: Focus) => void; aspect: string }) {
  const { map } = useMediaMap()
  if (!id) return null
  const m = map.get(id)
  const src = mediaUrl(m, id, 960)
  const clamp = (n: number) => Math.round(Math.min(100, Math.max(0, n)))
  const set = (x: number, y: number) => onChange({ x: clamp(x), y: clamp(y) })
  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    set(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100)
  }
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2
    const d = ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] } as Record<string, number[]>)[e.key]
    if (!d) return
    e.preventDefault()
    set(value.x + d[0], value.y + d[1])
  }
  return (
    <FieldShell label="Titik fokus" hint="Klik bagian foto yang harus selalu terlihat. Panah keyboard untuk menggeser, Shift untuk lebih jauh.">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
        <div
          role="slider"
          tabIndex={0}
          aria-label="Titik fokus foto"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={value.x}
          aria-valuetext={`${value.x}% dari kiri, ${value.y}% dari atas`}
          onPointerDown={pick}
          onKeyDown={key}
          className="relative cursor-crosshair touch-none overflow-hidden rounded-lg ring-1 ring-kumo-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kumo-focus"
          style={{ aspectRatio: m ? `${m.w} / ${m.h}` : '4 / 3' }}
        >
          <img src={src} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ backgroundColor: m?.color }} />
          <span
            className="pointer-events-none absolute grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-black shadow ring-2 ring-white"
            style={{ left: `${value.x}%`, top: `${value.y}%` }}
          >
            <Crosshair size={18} weight="bold" />
          </span>
        </div>
        <div className="w-24 sm:w-32">
          <div className="overflow-hidden rounded-lg ring-1 ring-kumo-line" style={{ aspectRatio: aspect }}>
            <img src={src} alt="" className="h-full w-full object-cover" style={{ objectPosition: objectPosition(value), backgroundColor: m?.color }} />
          </div>
          <p className="mt-1.5 text-center text-xs text-kumo-subtle">Potongan di website</p>
        </div>
      </div>
    </FieldShell>
  )
}

/**
 * A cropped photo with everything it needs: the photo (drop, upload or pick from Media), its focal point and its
 * alt text in the language being edited. `crop` is the website's crop (CSS aspect-ratio), `slot` the slot's shape.
 */
export function FramedPhotoField({
  field,
  label,
  hint,
  value,
  onChange,
  crop,
  slot = 'aspect-[4/3]',
}: {
  field: string
  label: string
  hint?: string
  value: FramedPhoto
  onChange: (v: FramedPhoto) => void
  crop: string
  slot?: string
}) {
  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
      <ImageSlot field={field} label={label} hint={hint} aspect={slot} value={value.id} onChange={(id) => onChange({ ...value, id })} />
      <div className="grid min-w-0 content-start gap-5">
        <FocusField id={value.id} aspect={crop} value={value.focus} onChange={(focus) => onChange({ ...value, focus })} />
        <TxField
          field={`${field}.alt`}
          label="Teks alternatif foto"
          required
          max={300}
          hint="Apa yang terlihat di foto, untuk pembaca layar dan Google."
          value={value.alt}
          onChange={(alt) => onChange({ ...value, alt })}
        />
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Tulis `admin/src/components/PhotoList.tsx`**

```tsx
import { useRef, useState } from 'react'
import { Button } from '@cloudflare/kumo'
import { ArrowLeft, ArrowRight, CloudArrowUp, ImagesSquare, X } from '@phosphor-icons/react'
import type { Photo } from '../../../shared/content'
import { useFieldLang } from './Fields'
import { MediaPicker } from './MediaPicker'
import { Thumb } from './Thumb'
import { DropArea, JobList, useUploads } from './Upload'

/*
 * An event's documentation photos, in website order: add several at once (drop, upload or pick from Media), each
 * with its alt text in the language being edited, arrows to reorder, X to take one out (it stays in Media).
 */
export function PhotoList({ value, onChange, field }: { value: Photo[]; onChange: (v: Photo[]) => void; field: string }) {
  const [lang] = useFieldLang()
  const [picker, setPicker] = useState(false)
  // uploads finish one after another before the page re-renders: append to the newest list, not the one at hand
  const latest = useRef(value)
  latest.current = value
  const append = (ids: string[]) => {
    const fresh = ids.filter((id) => !latest.current.some((p) => p.id === id)).map((id) => ({ id, alt: { en: '', id: '' } }))
    latest.current = [...latest.current, ...fresh]
    onChange(latest.current)
  }
  const { jobs, add } = useUploads((u) => append([u.id]))
  const move = (i: number, by: number) => {
    const next = [...value]
    const [x] = next.splice(i, 1)
    next.splice(i + by, 0, x)
    onChange(next)
  }
  const setAlt = (i: number, text: string) => onChange(value.map((p, j) => (j === i ? { ...p, alt: { ...p.alt, [lang]: text } } : p)))

  return (
    <div className="grid gap-3" data-field={field}>
      {value.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {value.map((p, i) => (
            <li key={p.id} data-field={`${field}.${i}`} className="grid min-w-0 gap-2 rounded-lg bg-kumo-base p-2 ring-1 ring-kumo-line">
              <div className="relative">
                <Thumb id={p.id} target={640} className="aspect-[4/3] w-full rounded-md" />
                <span className="absolute left-1.5 top-1.5 rounded bg-black/60 px-1.5 text-xs font-semibold text-white">{i + 1}</span>
                <span className="absolute right-1.5 top-1.5 flex gap-1">
                  <Button size="sm" shape="square" aria-label={`Geser foto ${i + 1} ke kiri`} icon={<ArrowLeft size={14} />} disabled={i === 0} onClick={() => move(i, -1)} />
                  <Button size="sm" shape="square" aria-label={`Geser foto ${i + 1} ke kanan`} icon={<ArrowRight size={14} />} disabled={i === value.length - 1} onClick={() => move(i, 1)} />
                  <Button size="sm" shape="square" aria-label={`Keluarkan foto ${i + 1}`} title="Keluarkan dari galeri (foto tetap ada di Media)" icon={<X size={14} />} onClick={() => onChange(value.filter((_, j) => j !== i))} />
                </span>
              </div>
              <input
                data-field={`${field}.${i}.alt`}
                lang={lang}
                aria-label={`Teks alternatif foto ${i + 1} (${lang.toUpperCase()})`}
                value={p.alt[lang]}
                placeholder={`Alt ${lang.toUpperCase()}: apa yang terlihat di foto`}
                onChange={(e) => setAlt(i, e.target.value)}
                className="h-9 w-full rounded-md bg-kumo-base px-2.5 text-sm text-kumo-default ring-1 ring-kumo-line outline-none placeholder:text-kumo-placeholder focus:ring-[1.5px] focus:ring-kumo-focus/60"
              />
            </li>
          ))}
        </ul>
      )}
      <DropArea onFiles={(f) => void add(f)}>
        {(active, pick) => (
          <div className={`flex flex-wrap items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-sm ${active ? 'border-kumo-brand bg-kumo-info-tint' : 'border-kumo-fill bg-kumo-recessed/60'}`}>
            <CloudArrowUp size={18} className="text-kumo-subtle" />
            <span className="text-kumo-default">{active ? 'Lepaskan di sini' : 'Seret foto dokumentasi ke sini, atau'}</span>
            {!active && (
              <>
                <Button size="sm" onClick={pick}>
                  Unggah
                </Button>
                <Button size="sm" icon={ImagesSquare} onClick={() => setPicker(true)}>
                  Pilih dari Media
                </Button>
              </>
            )}
          </div>
        )}
      </DropArea>
      <JobList jobs={jobs} />
      <MediaPicker open={picker} onOpenChange={setPicker} multiple onPick={append} />
    </div>
  )
}
```

- [ ] **Step 5: `Fields.tsx`: prop `field`, SlugField terkunci, NamesField, DateTimeField**

`Fields.tsx` memakai CRLF; skrip ini menjaganya. SlugField lama (sampai akhir file) diganti.

```bash
cat > /tmp/fields_tail.tsx <<'EOF'
/**
 * The page address (slug). Filled from the title while the record is new; the pen opens it for editing (a check
 * to keep, an X to undo). Once the record has been published it is locked: the link may already be shared.
 */
export function SlugField({ label, prefix, value, onChange, hint, locked, field }: { label: ReactNode; prefix: string; value: string; onChange: (v: string) => void; hint?: ReactNode; locked?: boolean; field?: string }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const done = () => {
    const v = slugify(draft)
    if (v) onChange(v)
    setEditing(false)
  }
  const iconBtn = 'grid size-8 shrink-0 place-items-center rounded-md text-kumo-subtle transition hover:bg-kumo-tint hover:text-kumo-default'
  return (
    <FieldShell field={field} label={label} hint={locked ? 'Sudah pernah di-publish: alamat dikunci supaya link yang sudah dibagikan tidak rusak.' : hint}>
      <span className={`flex min-h-11 items-stretch overflow-hidden rounded-lg ring-1 ${editing ? 'ring-[1.5px] ring-kumo-focus/60' : 'ring-kumo-line'}`}>
        <span className="flex shrink-0 items-center whitespace-nowrap bg-kumo-recessed px-3 text-sm text-kumo-subtle">{prefix}</span>
        {editing && !locked ? (
          <>
            <input
              autoFocus
              aria-label="Alamat halaman"
              className="w-full min-w-0 bg-kumo-base px-3 text-[15px] outline-none"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') (e.preventDefault(), done())
                if (e.key === 'Escape') setEditing(false)
              }}
            />
            <span className="flex items-center gap-0.5 bg-kumo-base pr-1">
              <button type="button" className={iconBtn} title="Simpan alamat" aria-label="Simpan alamat" onClick={done}>
                <Check size={16} weight="bold" />
              </button>
              <button type="button" className={iconBtn} title="Batal" aria-label="Batal ubah alamat" onClick={() => setEditing(false)}>
                <X size={15} weight="bold" />
              </button>
            </span>
          </>
        ) : (
          <>
            <span className={`flex min-w-0 flex-1 items-center truncate bg-kumo-recessed/50 px-3 text-[15px] ${value ? 'text-kumo-default' : 'text-kumo-placeholder'}`}>{value || 'terisi otomatis dari judul'}</span>
            <span className="flex items-center bg-kumo-recessed/50 pr-1">
              {locked ? (
                <span className={iconBtn} title="Alamat dikunci" aria-label="Alamat dikunci">
                  <LockSimple size={16} />
                </span>
              ) : (
                <button type="button" className={iconBtn} title="Ubah alamat" aria-label="Ubah alamat" onClick={() => (setDraft(value), setEditing(true))}>
                  <PencilSimple size={16} />
                </button>
              )}
            </span>
          </>
        )}
      </span>
    </FieldShell>
  )
}

const toNames = (s: string) =>
  s
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean)

/** Names, one per line (speakers): typed freely, stored as a list without empty lines. */
export function NamesField({ label, value, onChange, hint, placeholder, field }: { label: ReactNode; value: string[]; onChange: (v: string[]) => void; hint?: ReactNode; placeholder?: string; field?: string }) {
  const [raw, setRaw] = useState(value.join('\n'))
  // a change from outside (Undo, a reorder) replaces what is shown; typing keeps its blank lines
  useEffect(() => {
    setRaw((r) => (toNames(r).join('\n') === value.join('\n') ? r : value.join('\n')))
  }, [value])
  const l = useLabelled(hint)
  return (
    <FieldShell field={field} labelId={l.labelId} label={label} hint={hint}>
      <textarea
        {...l.input}
        className={`${inputCls} min-h-20 resize-y py-2.5 leading-relaxed`}
        value={raw}
        placeholder={placeholder}
        onChange={(e) => {
          setRaw(e.target.value)
          onChange(toNames(e.target.value))
        }}
      />
    </FieldShell>
  )
}

const boxCls = 'h-10 rounded-lg bg-kumo-base px-3 text-[15px] text-kumo-default ring-1 ring-kumo-line outline-none transition focus:ring-[1.5px] focus:ring-kumo-focus/60 disabled:opacity-50'

/**
 * A date and, unless `dateOnly`, a time, in WIB (Asia/Jakarta), stored as "2026-10-23T13:30:00+07:00". `optional`
 * adds Kosongkan (stored as ''); `defaultTime` is used when only the date is given.
 */
export function DateTimeField({
  label,
  value,
  onChange,
  dateOnly,
  defaultTime = '00:00',
  optional,
  required,
  hint,
  field,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  dateOnly?: boolean
  defaultTime?: string
  optional?: boolean
  required?: boolean
  hint?: ReactNode
  field?: string
}) {
  const date = value ? wibDate(value) : ''
  const time = value ? wibTime(value) : ''
  const set = (d: string, t: string) => onChange(d ? wibIso(d, dateOnly ? defaultTime : t || defaultTime) : '')
  return (
    <FieldShell
      field={field}
      label={label}
      hint={hint}
      required={required}
      right={
        optional && value ? (
          <button type="button" onClick={() => onChange('')} className="text-xs font-medium text-kumo-link hover:underline">
            Kosongkan
          </button>
        ) : (
          <span className="text-xs text-kumo-subtle">WIB</span>
        )
      }
    >
      <span className="flex flex-wrap gap-2">
        <input type="date" aria-label={`${label}: tanggal`} className={`${boxCls} min-w-40 flex-1`} value={date} onChange={(e) => set(e.target.value, time)} />
        {!dateOnly && <input type="time" step={60} aria-label={`${label}: jam`} className={`${boxCls} w-32`} value={time} disabled={!date} onChange={(e) => set(date, e.target.value)} />}
      </span>
    </FieldShell>
  )
}
EOF
python - <<'EOF'
import sys; sys.path.insert(0, '/tmp'); from sj_edit import edit
p = 'admin/src/components/Fields.tsx'
edit(p, [
("import { createContext, useContext, useId, useState, type ReactNode } from 'react'",
 "import { createContext, useContext, useEffect, useId, useState, type ReactNode } from 'react'"),
("import { type Lang, type Tx } from '../../../shared/content'",
 "import { slugify, wibDate, wibIso, wibTime, type Lang, type Tx } from '../../../shared/content'"),
("import { Check, Eye, EyeSlash, MapPin, PencilSimple, X } from '@phosphor-icons/react'",
 "import { Check, Eye, EyeSlash, LockSimple, MapPin, PencilSimple, X } from '@phosphor-icons/react'"),
(" * wrapped in a group named by the label.\n */\nexport function FieldShell({ label, hint, right, children, required, labelId }: { label: ReactNode; hint?: ReactNode; right?: ReactNode; children: ReactNode; required?: boolean; labelId?: string }) {",
 " * wrapped in a group named by the label. `field` is the checklist path (data-field) that \"Lengkapi dulu\" scrolls to.\n */\nexport function FieldShell({ label, hint, right, children, required, labelId, field }: { label: ReactNode; hint?: ReactNode; right?: ReactNode; children: ReactNode; required?: boolean; labelId?: string; field?: string }) {"),
('    <div className="grid gap-1.5" {...(labelId',
 '    <div className="grid gap-1.5" data-field={field} {...(labelId'),
("export function TxField({ label, value, onChange, hint, placeholder, multiline, required, max, onRemove }: { label: ReactNode; value: Tx; onChange: (v: Tx) => void; hint?: ReactNode; placeholder?: Tx | string; multiline?: boolean; required?: boolean; max?: number; onRemove?: () => void }) {",
 "export function TxField({ label, value, onChange, hint, placeholder, multiline, required, max, onRemove, field }: { label: ReactNode; value: Tx; onChange: (v: Tx) => void; hint?: ReactNode; placeholder?: Tx | string; multiline?: boolean; required?: boolean; max?: number; onRemove?: () => void; field?: string }) {"),
("    <FieldShell\n      labelId={l.labelId}\n",
 "    <FieldShell\n      field={field}\n      labelId={l.labelId}\n"),
("export function TextField({ label, value, onChange, hint, placeholder, required, prefix, type = 'text', right, list }: { label: ReactNode; value: string; onChange: (v: string) => void; hint?: ReactNode; placeholder?: string; required?: boolean; prefix?: string; type?: string; right?: ReactNode; list?: string }) {",
 "export function TextField({ label, value, onChange, hint, placeholder, required, prefix, type = 'text', right, list, field }: { label: ReactNode; value: string; onChange: (v: string) => void; hint?: ReactNode; placeholder?: string; required?: boolean; prefix?: string; type?: string; right?: ReactNode; list?: string; field?: string }) {"),
("    <FieldShell labelId={l.labelId} label={label} hint={hint} required={required} right={right}>",
 "    <FieldShell field={field} labelId={l.labelId} label={label} hint={hint} required={required} right={right}>"),
])
s = open(p, encoding='utf-8', newline='').read()
nl = '\r\n' if '\r\n' in s else '\n'
start = s.index('/**' + nl + ' * The page address (slug).')
tail = open('/tmp/fields_tail.tsx', encoding='utf-8').read().replace('\r\n', '\n').replace('\n', nl)
open(p, 'w', encoding='utf-8', newline='').write(s[:start] + tail)
print('Fields.tsx ok')
EOF
```
Expected: `Fields.tsx ok`.

- [ ] **Step 6: `ImageSlot.tsx`: prop `field`**

```bash
python - <<'EOF'
import sys; sys.path.insert(0, '/tmp'); from sj_edit import edit
edit('admin/src/components/ImageSlot.tsx', [
("  natural,\n}: {", "  natural,\n  field,\n}: {"),
("  natural?: boolean\n}) {", "  natural?: boolean\n  /** the checklist path of this photo (data-field), for \"Lengkapi dulu\" */\n  field?: string\n}) {"),
("    <div className={className}>", "    <div className={className} data-field={field}>"),
])
EOF
```

- [ ] **Step 7: Checkpoint** — `git status --short` (tanpa commit).

---

### Tugas 9: Panel Publikasi dan build

**Files:**
- Create: `admin/src/components/PublishPanel.tsx`

- [ ] **Step 1: Tulis `admin/src/components/PublishPanel.tsx`**

```tsx
import { Banner, Button } from '@cloudflare/kumo'
import { ArrowCounterClockwise, ArrowSquareOut, CaretRight, CheckCircle, Circle, CircleNotch, Eye, EyeSlash, FloppyDisk, RocketLaunch, Trash, WarningCircle } from '@phosphor-icons/react'
import type { RecordState } from '../../../shared/content'
import { issueText, type Issue } from '../../../shared/checklist'
import { AsideSection } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { useContentActions } from '../lib/actions'
import { ago, dateTime } from '../lib/format'
import { KINDS } from '../lib/labels'
import { reveal } from '../lib/reveal'
import type { Kind, PageRecord } from '../lib/types'
import { useConfirm } from './Confirm'
import { useFieldLang } from './Fields'
import { StateBadge } from './StateBadge'
import { useToasts } from './Toaster'

/*
 * The editor's right-hand panel: where the item stands, Simpan draft / Publish / Preview, and what is still missing
 * (live, from shared/checklist.ts like the Worker's own check): each row goes to its empty field. Publish with
 * something missing opens a short popup instead, and "Tunjukkan" goes to the first one. PublishPanel is for an event
 * or a role; PagePublishPanel for a page's settings (only Simpan draft and Publish).
 */

/** Go to the field of an issue, switching the language tab when the other language is the empty one. */
function useGoTo() {
  const [lang, setLang] = useFieldLang()
  const toasts = useToasts()
  return (issue: Issue) => {
    const to = reveal(issue, lang, setLang)
    if (to)
      toasts.add({
        title: `Beralih ke ${to === 'en' ? 'English' : 'Bahasa Indonesia'}`,
        description: `Isian ${lang === 'en' ? 'English' : 'Bahasa Indonesia'} tetap ada; bagian ini yang masih kosong.`,
      })
  }
}

/** Publish pressed with something missing: the list in a popup, "Tunjukkan" goes to the first one. */
function useMissing() {
  const { confirm, dialog } = useConfirm()
  const goTo = useGoTo()
  const ask = async (issues: Issue[]) => {
    const go = await confirm({
      title: 'Belum bisa di-publish',
      body: (
        <span className="grid gap-1">
          <span>Masih ada yang perlu diisi:</span>
          {issues.slice(0, 8).map((i) => (
            <span key={`${i.field}|${i.label}`} className="text-kumo-default">
              • {issueText(i)}
            </span>
          ))}
          {issues.length > 8 && <span>dan {issues.length - 8} lainnya</span>}
        </span>
      ),
      action: 'Tunjukkan',
    })
    if (go) goTo(issues[0])
  }
  return { ask, dialog }
}

/** What still stops Publish, one row each; a row goes to its field. */
export function Checklist({ issues }: { issues: Issue[] }) {
  const goTo = useGoTo()
  if (!issues.length)
    return (
      <p className="flex items-center gap-1.5 text-sm text-kumo-default">
        <CheckCircle size={15} weight="fill" className="text-kumo-success" /> Siap di-publish, semua isian lengkap
      </p>
    )
  return (
    <>
      <p className="text-sm font-medium text-kumo-strong">{issues.length} hal lagi sebelum bisa di-publish</p>
      <ul className="-mx-2 mt-2 grid">
        {issues.map((i) => (
          <li key={`${i.field}|${i.label}`}>
            <button type="button" onClick={() => goTo(i)} className="group flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm text-kumo-default transition hover:bg-kumo-tint">
              <Circle size={14} className="shrink-0 text-kumo-subtle" />
              <span className="min-w-0 flex-1">{issueText(i)}</span>
              <CaretRight size={13} className="shrink-0 text-kumo-subtle opacity-0 transition group-hover:opacity-100" />
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

/** "Menyimpan…", "Belum tersimpan", "Ada perubahan yang belum disimpan" or "Tersimpan 5 mnt lalu". */
function SaveStatus({ saving, saveError, empty, unsaved, savedAt }: { saving: boolean; saveError: string | null; empty?: string; unsaved: boolean; savedAt: string | null }) {
  return (
    <p className="mb-4 flex items-center gap-1.5 text-sm text-kumo-subtle" aria-live="polite">
      {saving ? (
        <>
          <CircleNotch size={15} className="animate-spin" /> Menyimpan…
        </>
      ) : saveError ? (
        <>
          <WarningCircle size={15} className="text-kumo-danger" /> <span className="text-kumo-danger">Belum tersimpan</span>
        </>
      ) : empty ? (
        empty
      ) : unsaved ? (
        'Ada perubahan yang belum disimpan'
      ) : (
        <>
          <CheckCircle size={15} className="text-kumo-success" /> Tersimpan {ago(savedAt)}
        </>
      )}
    </p>
  )
}

/** "Tayang sejak" and the address on the website. */
function Facts({ live, publishedAt, path }: { live: boolean; publishedAt: string | null; path: string }) {
  return (
    <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
      <dt className="text-kumo-subtle">Tayang sejak</dt>
      <dd className="text-right">{live ? dateTime(publishedAt) : '-'}</dd>
      <dt className="text-kumo-subtle">Alamat</dt>
      <dd className="truncate text-right">
        {live ? (
          <a href={`${PUBLIC_SITE}${path}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-kumo-link hover:underline">
            {path} <ArrowSquareOut size={12} />
          </a>
        ) : (
          <span className="text-kumo-subtle">{path}</span>
        )}
      </dd>
    </dl>
  )
}

export function PublishPanel({
  kind,
  id,
  title,
  slug,
  state,
  dirty,
  isNew,
  unsaved,
  saving,
  savedAt,
  saveError,
  issues,
  publishedAt,
  onSave,
  onStateChange,
  onRemoved,
}: {
  kind: Kind
  id: number | null
  title: string
  slug: string
  state: RecordState
  dirty: boolean
  isNew: boolean
  unsaved: boolean
  saving: boolean
  savedAt: string | null
  saveError: string | null
  issues: Issue[]
  publishedAt: string | null
  onSave: () => Promise<boolean>
  onStateChange: (s: RecordState, publishedAt?: string) => void
  /** after Hapus permanen: back to the list */
  onRemoved: () => void
}) {
  const actions = useContentActions(kind)
  const missing = useMissing()
  const [lang] = useFieldLang()
  const live = state === 'published'

  async function publish() {
    if (!id) return
    if (issues.length) return void (await missing.ask(issues))
    if (unsaved && !(await onSave())) return
    const r = await actions.publish(id, title)
    if (r) onStateChange('published', String(r.published_at ?? new Date().toISOString()))
  }
  async function preview() {
    if (!id) return
    if (unsaved && !(await onSave())) return
    await actions.preview(id, lang)
  }

  return (
    <>
      {missing.dialog}
      <AsideSection title="Publikasi" extra={!isNew && <StateBadge state={state} dirty={dirty || unsaved} />}>
        <SaveStatus saving={saving} saveError={saveError} empty={isNew ? 'Belum disimpan. Simpan draft untuk mulai.' : undefined} unsaved={unsaved} savedAt={savedAt} />
        <div className="grid gap-2">
          {state === 'trashed' ? (
            <>
              <p className="text-sm text-kumo-subtle">Ada di Trash. Pulihkan dulu untuk mengubah atau mem-publish.</p>
              <Button
                className="w-full justify-center"
                icon={ArrowCounterClockwise}
                onClick={async () => {
                  if (!id) return
                  const r = await actions.restore(id, title)
                  if (r) onStateChange(r.state as RecordState)
                }}
              >
                Pulihkan dari Trash
              </Button>
              <Button className="w-full justify-center" variant="secondary-destructive" icon={Trash} onClick={async () => id && (await actions.remove(id, title)) && onRemoved()}>
                Hapus permanen
              </Button>
            </>
          ) : (
            <>
              {live && !dirty && !unsaved ? (
                <Button className="w-full justify-center" variant="secondary" icon={CheckCircle} disabled>
                  Tayang · tidak ada perubahan
                </Button>
              ) : (
                <Button className="w-full justify-center" variant="primary" icon={RocketLaunch} disabled={isNew} onClick={() => void publish()}>
                  {live ? 'Publish perubahan' : 'Publish'}
                </Button>
              )}
              <div className="grid grid-cols-2 gap-2">
                <Button className="w-full justify-center" icon={FloppyDisk} loading={saving} disabled={!isNew && !unsaved} onClick={() => void onSave()}>
                  Simpan draft
                </Button>
                <Button className="w-full justify-center" icon={Eye} disabled={isNew} onClick={() => void preview()}>
                  Preview
                </Button>
              </div>
            </>
          )}
        </div>
        {saveError && <Banner variant="error" size="sm" className="mt-3" description={saveError} />}
        {!isNew && state !== 'trashed' && (
          <div className="mt-5 border-t border-kumo-hairline pt-4">
            <Checklist issues={issues} />
          </div>
        )}
        {!isNew && <Facts live={live} publishedAt={publishedAt} path={KINDS[kind].site(slug)} />}
      </AsideSection>

      {!isNew && id && state !== 'trashed' && (
        <AsideSection title="Lainnya">
          <div className="grid gap-2">
            {live && (
              <>
                <Button className="w-full justify-center" icon={EyeSlash} onClick={async () => (await actions.takedown(id, title)) && onStateChange('taken_down')}>
                  Turunkan dari website
                </Button>
                {kind === 'role' && <p className="text-xs text-kumo-subtle">Lowongan sudah terisi? Turunkan saja, tidak perlu dihapus.</p>}
              </>
            )}
            <Button className="w-full justify-center" variant="secondary-destructive" icon={Trash} onClick={async () => (await actions.trash(id, title, live)) && onStateChange('trashed')}>
              Pindahkan ke Trash
            </Button>
          </div>
        </AsideSection>
      )}
      {actions.dialog}
    </>
  )
}

/** The panel of a page's settings: Simpan draft, Publish, Preview, and the checklist. */
export function PagePublishPanel({
  pageKey,
  record,
  unsaved,
  saving,
  publishing,
  issues,
  onSave,
  onPublish,
  onPreview,
}: {
  pageKey: 'careers' | 'events'
  record: PageRecord<unknown>
  unsaved: boolean
  saving: boolean
  publishing: boolean
  issues: Issue[]
  onSave: () => Promise<boolean>
  onPublish: () => Promise<boolean>
  onPreview: () => void
}) {
  const missing = useMissing()
  const live = !!record.published
  async function publish() {
    if (issues.length) return void (await missing.ask(issues))
    await onPublish()
  }
  return (
    <>
      {missing.dialog}
      <AsideSection title="Publikasi" extra={<StateBadge state={live ? 'published' : 'draft'} dirty={record.dirty || unsaved} />}>
        <SaveStatus saving={saving} saveError={null} empty={!record.saved && !unsaved ? 'Belum pernah disimpan.' : undefined} unsaved={unsaved} savedAt={record.updated_at} />
        <div className="grid gap-2">
          {live && !record.dirty && !unsaved ? (
            <Button className="w-full justify-center" variant="secondary" icon={CheckCircle} disabled>
              Tayang · tidak ada perubahan
            </Button>
          ) : (
            <Button className="w-full justify-center" variant="primary" icon={RocketLaunch} loading={publishing} disabled={!record.saved && !unsaved} onClick={() => void publish()}>
              {live ? 'Publish perubahan' : 'Publish'}
            </Button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Button className="w-full justify-center" icon={FloppyDisk} loading={saving} disabled={!unsaved} onClick={() => void onSave()}>
              Simpan draft
            </Button>
            <Button className="w-full justify-center" icon={Eye} onClick={onPreview}>
              Preview
            </Button>
          </div>
        </div>
        <div className="mt-5 border-t border-kumo-hairline pt-4">
          <Checklist issues={issues} />
        </div>
        <Facts live={live} publishedAt={record.published_at} path={`/id/${pageKey}`} />
      </AsideSection>
    </>
  )
}
```

- [ ] **Step 2: Build dashboard**

```bash
cd admin && npm run build
```
Expected: `tsc -b` tanpa error dan `vite build` selesai. (Komponen baru belum dipakai halaman mana pun; tsc tetap memeriksanya karena ada di `src/`.)

- [ ] **Step 3: Checkpoint** — `git status --short` (tanpa commit).

---

## Grup D — Events di dashboard

### Tugas 10: Daftar acara dan lowongan (`ContentList`)

**Files:**
- Create: `admin/src/pages/ContentList.tsx`

Satu komponen untuk dua modul (pola Kadanglabo), diimpor langsung (bukan lazy) karena menerima prop `kind`.

- [ ] **Step 1: Tulis `admin/src/pages/ContentList.tsx`**

```tsx
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Badge, Button, DropdownMenu, Empty, InputGroup, LayerCard, Pagination, Select } from '@cloudflare/kumo'
import {
  ArrowClockwise,
  ArrowCounterClockwise,
  ArrowSquareOut,
  Briefcase,
  CalendarDots,
  DotsThree,
  Eye,
  EyeSlash,
  GearSix,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  RocketLaunch,
  Trash,
} from '@phosphor-icons/react'
import { wibDate, wibTime, type CareersPage } from '../../../shared/content'
import { StateBadge } from '../components/StateBadge'
import { Thumb } from '../components/Thumb'
import { Page } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { useContentActions } from '../lib/actions'
import { ago, date, matches } from '../lib/format'
import { EVENT_TYPE_LABEL, JOB_TYPE_LABEL, KINDS } from '../lib/labels'
import type { Kind, ListItem, PageRecord } from '../lib/types'
import { useFetch } from '../lib/useFetch'

const PER_PAGE = 15
const TABS = [
  ['active', 'Semua'],
  ['published', 'Tayang'],
  ['changed', 'Ada perubahan'],
  ['draft', 'Draft'],
  ['taken_down', 'Diturunkan'],
  ['trashed', 'Trash'],
] as const

/** Which status tab a row belongs to; "Ada perubahan" = live, with edits not yet on the website. */
const inTab = (i: ListItem, tab: string) => (tab === 'active' ? i.state !== 'trashed' : tab === 'changed' ? i.state === 'published' && !!i.dirty : i.state === tab)
const labelOf = (m: Record<string, string>, k: string | null | undefined) => (k ? (m[k] ?? k) : '')
/** "23 Okt 2026, 13.30 WIB", or the date alone for a date-only event. */
const when = (iso?: string) => (iso ? `${date(wibDate(iso))}${wibTime(iso) === '00:00' ? '' : `, ${wibTime(iso).replace(':', '.')} WIB`}` : '')

/* Events or roles: status tabs, a search card, then the list (after Kadanglabo's ContentList). */
export function ContentList({ kind }: { kind: Kind }) {
  const isEvent = kind === 'event'
  const k = KINDS[kind]
  const navigate = useNavigate()
  const { data, loading, reload } = useFetch<{ items: ListItem[] }>(k.api)
  const careers = useFetch<PageRecord<CareersPage>>(isEvent ? null : '/pages/careers')
  const actions = useContentActions(kind)
  const [q, setQ] = useState('')
  const [tab, setTab] = useState('active')
  const [sort, setSort] = useState('date:desc')
  const [page, setPage] = useState(1)

  const deptLabel = useMemo(() => {
    const names = new Map((careers.data?.draft.departments ?? []).map((d) => [d.key, d.label.id || d.label.en]))
    return (key?: string | null) => (key ? (names.get(key) ?? key) : 'Tanpa departemen')
  }, [careers.data])

  const rows = useMemo(() => {
    let r = (data?.items ?? []).filter((i) => inTab(i, tab))
    if (q.trim()) r = r.filter((i) => matches(`${i.title} ${i.slug} ${isEvent ? '' : deptLabel(i.department)}`, q))
    const [key, dir] = sort.split(':')
    // ascending comparisons; 'desc' flips them
    const by: Record<string, (a: ListItem, b: ListItem) => number> = {
      date: (a, b) => (a.starts_at ?? a.posted ?? '').localeCompare(b.starts_at ?? b.posted ?? '') || a.id - b.id,
      updated: (a, b) => a.updated_at.localeCompare(b.updated_at),
      title: (a, b) => a.title.localeCompare(b.title, 'id'),
    }
    const f = by[key] ?? by.date
    return [...r].sort((a, b) => (dir === 'asc' ? f(a, b) : f(b, a)))
  }, [data, tab, q, sort, isEvent, deptLabel])

  const pageRows = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const all = data?.items ?? []
  const count = (t: string) => all.filter((i) => inTab(i, t)).length
  const tabs = TABS.filter(([t]) => t === 'active' || t === tab || count(t) > 0)
  const reset = () => setPage(1)
  const filtered = !!q.trim() || tab !== 'active'
  const Icon = isEvent ? CalendarDots : Briefcase
  const site = `${PUBLIC_SITE}/id/${isEvent ? 'events' : 'careers'}`

  return (
    <Page
      title={isEvent ? 'Events' : 'Careers'}
      pill={
        <a href={site} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[13px] font-medium ring-1 ring-kumo-line transition hover:bg-kumo-tint">
          {isEvent ? 'Events & Activity' : 'Careers'} <ArrowSquareOut size={12} />
        </a>
      }
      description={
        isEvent
          ? 'Acara di halaman Events & Activity, halaman detail acara, dan bagian acara di Beranda.'
          : 'Lowongan di halaman Careers. Lowongan yang sudah terisi cukup diturunkan, tidak perlu dihapus.'
      }
      actions={
        <>
          <Button icon={GearSix} onClick={() => navigate(`${k.route}/settings`)}>
            Pengaturan halaman
          </Button>
          <Button variant="primary" icon={Plus} onClick={() => navigate(`${k.route}/new`)}>
            {k.newLabel}
          </Button>
        </>
      }
    >
      {/* status tabs, underlined like Cloudflare's page tabs */}
      <nav className="mb-5 flex flex-wrap gap-x-6 border-b border-kumo-line" aria-label="Status">
        {tabs.map(([t, label]) => (
          <button
            key={t}
            onClick={() => (setTab(t), reset())}
            aria-current={tab === t ? 'page' : undefined}
            className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 pb-2.5 text-sm transition ${tab === t ? 'border-kumo-brand font-medium text-kumo-strong' : 'border-transparent text-kumo-subtle hover:text-kumo-strong'}`}
          >
            {label}
            <span className={`rounded-full px-1.5 py-px text-xs tabular-nums ${tab === t ? 'bg-kumo-tint text-kumo-strong' : 'bg-kumo-recessed text-kumo-subtle'}`}>{data ? count(t) : '-'}</span>
          </button>
        ))}
      </nav>

      <div className="mb-5 rounded-xl bg-kumo-recessed p-1.5 ring-1 ring-kumo-hairline">
        <div className="admin-filterbar flex flex-wrap items-stretch gap-0 overflow-hidden rounded-lg bg-kumo-base ring-1 ring-kumo-line sm:flex-nowrap">
          <InputGroup className="min-w-0 flex-1 rounded-none border-0 shadow-none ring-0 focus-within:ring-0">
            <InputGroup.Addon>
              <MagnifyingGlass size={16} />
            </InputGroup.Addon>
            <InputGroup.Input placeholder={isEvent ? 'Cari judul atau alamat acara' : 'Cari posisi atau departemen'} aria-label="Cari" value={q} onChange={(e) => (setQ(e.target.value), reset())} />
          </InputGroup>
          <Divider />
          <Select
            aria-label="Urutkan"
            className="w-auto min-w-44 rounded-none border-0 shadow-none ring-0"
            value={sort}
            onValueChange={(v) => setSort(String(v))}
            items={{ 'date:desc': isEvent ? 'Tanggal acara terbaru' : 'Diposting terbaru', 'date:asc': isEvent ? 'Tanggal acara terlama' : 'Diposting terlama', 'updated:desc': 'Terakhir diubah', 'title:asc': 'Judul A-Z' }}
          />
          <Divider />
          <button onClick={() => void reload()} className="grid w-11 shrink-0 place-items-center text-kumo-subtle transition hover:bg-kumo-tint" aria-label="Muat ulang">
            <ArrowClockwise size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {data && rows.length === 0 ? (
        <Empty
          className="border-kumo-line bg-kumo-base"
          icon={<Icon size={44} />}
          title={filtered ? 'Tidak ada yang cocok' : isEvent ? 'Belum ada acara' : 'Belum ada lowongan'}
          description={filtered ? 'Coba kata kunci atau status lain.' : 'Mulai dengan membuat yang pertama.'}
          contents={
            filtered ? undefined : (
              <Button variant="primary" icon={Plus} onClick={() => navigate(`${k.route}/new`)}>
                {k.newLabel}
              </Button>
            )
          }
        />
      ) : (
        <LayerCard className="p-0">
          <LayerCard.Secondary className="flex items-center justify-between">
            <span>{tab === 'active' ? (isEvent ? 'Semua acara' : 'Semua lowongan') : TABS.find(([t]) => t === tab)?.[1]}</span>
            <span className="text-xs font-normal text-kumo-subtle">{data ? `${rows.length} ${isEvent ? 'acara' : 'lowongan'}` : ''}</span>
          </LayerCard.Secondary>
          <LayerCard.Primary className="p-0">
            <ul className="divide-y divide-kumo-hairline">
              {!data &&
                Array.from({ length: 6 }, (_, i) => (
                  <li key={i} className="px-5 py-3">
                    <div className="h-10 animate-pulse rounded-md bg-kumo-recessed" />
                  </li>
                ))}
              {pageRows.map((r) => (
                <li key={r.id} className="admin-content-row flex cursor-pointer items-center gap-3 px-5 py-3 transition hover:bg-kumo-tint" onClick={() => navigate(`${k.route}/${r.id}`)}>
                  {isEvent ? (
                    <Thumb id={r.poster} className="h-12 w-10 rounded-md" />
                  ) : (
                    <span className="grid size-10 shrink-0 place-items-center rounded-md bg-kumo-recessed text-kumo-subtle">
                      <Briefcase size={18} />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="flex min-w-0 items-center gap-2">
                      <Link to={`${k.route}/${r.id}`} className="truncate text-sm font-medium text-kumo-strong hover:underline" onClick={(event) => event.stopPropagation()}>
                        {r.title || 'Tanpa judul'}
                      </Link>
                      {!!r.example && <Badge variant="outline">Contoh</Badge>}
                    </span>
                    <span className="block truncate text-xs text-kumo-subtle">
                      {isEvent
                        ? [when(r.starts_at), labelOf(EVENT_TYPE_LABEL, r.type)].filter(Boolean).join(' · ')
                        : [deptLabel(r.department), labelOf(JOB_TYPE_LABEL, r.type), r.posted ? `diposting ${date(r.posted)}` : ''].filter(Boolean).join(' · ')}
                      {isEvent && !r.poster && r.state !== 'trashed' && <span className="text-kumo-warning"> · belum ada poster</span>}
                    </span>
                  </span>
                  <span className="hidden w-36 shrink-0 text-right text-xs text-kumo-subtle md:block">
                    Diubah {ago(r.updated_at)}
                    {r.updated_by && <span className="block text-kumo-inactive">oleh {r.updated_by}</span>}
                  </span>
                  <span className="admin-content-status flex w-40 shrink-0 justify-end">
                    <StateBadge state={r.state} dirty={!!r.dirty} />
                  </span>
                  <span onClick={(e) => e.stopPropagation()}>
                    <RowMenu kind={kind} row={r} actions={actions} onEdit={() => navigate(`${k.route}/${r.id}`)} />
                  </span>
                </li>
              ))}
            </ul>
          </LayerCard.Primary>
        </LayerCard>
      )}

      {rows.length > PER_PAGE && (
        <div className="mt-5 flex justify-end">
          <Pagination page={page} setPage={setPage} perPage={PER_PAGE} totalCount={rows.length} />
        </div>
      )}
      {actions.dialog}
    </Page>
  )
}

const Divider = () => <span className="hidden w-px shrink-0 bg-kumo-line sm:block" />

function RowMenu({ kind, row, actions, onEdit }: { kind: Kind; row: ListItem; actions: ReturnType<typeof useContentActions>; onEdit: () => void }) {
  const live = row.state === 'published'
  return (
    <DropdownMenu>
      <DropdownMenu.Trigger render={<Button variant="ghost" size="sm" shape="square" aria-label={`Pilihan untuk ${row.title}`} icon={<DotsThree weight="bold" size={18} />} />} />
      <DropdownMenu.Content align="end" className="min-w-52">
        {row.state === 'trashed' ? (
          <>
            <DropdownMenu.Item icon={ArrowCounterClockwise} onClick={() => void actions.restore(row.id, row.title)}>
              Pulihkan
            </DropdownMenu.Item>
            <DropdownMenu.Separator />
            <DropdownMenu.Item icon={Trash} variant="danger" onClick={() => void actions.remove(row.id, row.title)}>
              Hapus permanen
            </DropdownMenu.Item>
          </>
        ) : (
          <>
            <DropdownMenu.Item icon={PencilSimple} onClick={onEdit}>
              Edit
            </DropdownMenu.Item>
            <DropdownMenu.Item icon={Eye} onClick={() => void actions.preview(row.id)}>
              Preview
            </DropdownMenu.Item>
            {live && (
              <DropdownMenu.LinkItem href={`${PUBLIC_SITE}${KINDS[kind].site(row.slug)}`} target="_blank" icon={ArrowSquareOut}>
                Lihat di website
              </DropdownMenu.LinkItem>
            )}
            <DropdownMenu.Separator />
            {(!live || !!row.dirty) && (
              <DropdownMenu.Item icon={RocketLaunch} onClick={() => void actions.publish(row.id, row.title)}>
                {live ? 'Publish perubahan' : 'Publish'}
              </DropdownMenu.Item>
            )}
            {live && (
              <DropdownMenu.Item icon={EyeSlash} onClick={() => void actions.takedown(row.id, row.title)}>
                Turunkan dari website
              </DropdownMenu.Item>
            )}
            <DropdownMenu.Separator />
            <DropdownMenu.Item icon={Trash} variant="danger" onClick={() => void actions.trash(row.id, row.title, live)}>
              Pindahkan ke Trash
            </DropdownMenu.Item>
          </>
        )}
      </DropdownMenu.Content>
    </DropdownMenu>
  )
}
```

Catatan: `Badge variant="outline"` sudah dipakai `StateBadge` (Trash). Kalau Kumo menolak `variant="outline"` tanpa `appearance`, pakai `<Badge variant="outline" appearance="dot">`.

- [ ] **Step 2: Checkpoint** — `git status --short` (tanpa commit).

---

### Tugas 11: Editor acara dan route Events

**Files:**
- Create: `admin/src/pages/EventEditor.tsx`
- Modify: `admin/src/App.tsx`

- [ ] **Step 1: Tulis `admin/src/pages/EventEditor.tsx`**

```tsx
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Button, Empty, LinkButton, Loader, Select, Switch } from '@cloudflare/kumo'
import { ArrowLeft } from '@phosphor-icons/react'
import {
  blankEvent,
  blankSession,
  EVENT_FORMATS,
  EVENT_TYPES,
  REGISTRATIONS,
  SAJIWA_HOST,
  SAJIWA_VENUE,
  slugify,
  tx,
  wibDate,
  wibIso,
  wibTime,
  type EventContent,
  type EventSession,
  type Lang,
  type Tx,
} from '../../../shared/content'
import { eventIssues } from '../../../shared/checklist'
import { DateTimeField, EditLangProvider, FieldShell, LangTabs, NamesField, Section, SlugField, TextField, TxField } from '../components/Fields'
import { FramedPhotoField } from '../components/FocusField'
import { LeaveDialog } from '../components/LeaveDialog'
import { SuggestContext } from '../components/MediaPicker'
import { PhotoList } from '../components/PhotoList'
import { PublishPanel } from '../components/PublishPanel'
import { Repeater } from '../components/Repeater'
import { StateBadge } from '../components/StateBadge'
import { Page } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { EVENT_FORMAT_LABEL, EVENT_TYPE_LABEL, options, REGISTRATION_LABEL } from '../lib/labels'
import { mutate } from '../lib/useFetch'
import { useRecordEditor } from '../lib/useRecordEditor'

/* One event, in the order of its page on the website. /events/new opens a blank one. Keyed by id: a fresh editor per record. */
export default function EventEditorPage() {
  const { id } = useParams()
  return <EventEditor key={id} id={id} />
}

function EventEditor({ id }: { id: string | undefined }) {
  const navigate = useNavigate()
  const e = useRecordEditor<EventContent>('event', id, blankEvent, eventIssues)
  const [lang, setLang] = useState<Lang>('id')
  const [slugTouched, setSlugTouched] = useState(!e.isNew)
  const d = e.draft

  if (e.error)
    return (
      <Page title="Acara" aside={false}>
        <Empty title="Acara tidak bisa dibuka" description={e.error.message} contents={<LinkButton href="/events" icon={ArrowLeft}>Kembali ke daftar</LinkButton>} />
      </Page>
    )
  if (!d)
    return (
      <div className="grid place-items-center py-32">
        <Loader size="lg" />
      </div>
    )

  const set = <K extends keyof EventContent>(k: K, v: EventContent[K]) => e.update((x) => ({ ...x, [k]: v }))
  const locked = !!e.meta?.published
  const name = d.title.id || d.title.en
  // the address follows the title until it is set by hand, and never once published
  const setTitle = (t: Tx) => e.update((x) => ({ ...x, title: t, ...(slugTouched || locked ? {} : { slug: slugify(t.id || t.en) }) }))
  const setDateOnly = (on: boolean) =>
    e.update((x) => ({
      ...x,
      dateOnly: on,
      startsAt: wibIso(wibDate(x.startsAt), on ? '00:00' : '19:00'),
      endsAt: x.endsAt ? wibIso(wibDate(x.endsAt), on ? '23:59' : wibTime(x.endsAt)) : '',
    }))
  const page = `${PUBLIC_SITE}/id/events`

  return (
    <EditLangProvider value={{ lang, setLang }}>
      <SuggestContext.Provider value={{ owner: name, group: 'Events' }}>
        <Page
          wide
          responsiveAside
          sticky
          title={name || 'Acara baru'}
          pill={e.meta && <StateBadge state={e.meta.state} dirty={!!e.meta.dirty || e.unsaved} />}
          back={{ label: 'Events', href: '/events' }}
          tabs={<LangTabs lang={lang} setLang={setLang} />}
          aside={
            <PublishPanel
              kind="event"
              id={e.meta?.id ?? null}
              title={name || 'Tanpa judul'}
              slug={e.meta?.slug ?? d.slug}
              state={e.meta?.state ?? 'draft'}
              dirty={!!e.meta?.dirty}
              isNew={e.isNew}
              unsaved={e.unsaved}
              saving={e.saving}
              savedAt={e.savedAt}
              saveError={e.saveError}
              issues={e.issues}
              publishedAt={e.meta?.published_at ?? null}
              onSave={() => e.save()}
              onStateChange={(s, at) => (e.setState(s, at ? { published_at: at, dirty: 0, published: d } : {}), mutate('/events'))}
              onRemoved={() => navigate('/events')}
            />
          }
        >
          <div className="grid gap-6">
            <Section n={1} title="Dasar" description="Judul, alamat halaman, dan jenis acara." where="Kartu acara dan halaman detail" href={page}>
              <TxField field="title" label="Judul" required max={160} value={d.title} onChange={setTitle} />
              <SlugField
                field="slug"
                label="Alamat halaman"
                prefix="/events/"
                value={d.slug}
                locked={locked}
                hint="Terisi otomatis dari judul. Setelah di-publish, alamat dikunci."
                onChange={(v) => (setSlugTouched(true), set('slug', v))}
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <FieldShell label="Jenis acara">
                  <Select aria-label="Jenis acara" className="w-full" value={d.type} onValueChange={(v) => set('type', String(v) as EventContent['type'])} items={options(EVENT_TYPES, EVENT_TYPE_LABEL)} />
                </FieldShell>
                <FieldShell label="Acara contoh" hint="Untuk presentasi: ditandai Contoh di website dan tidak masuk Google.">
                  <Switch label="Ini acara contoh" checked={d.example} onCheckedChange={(on) => set('example', on)} />
                </FieldShell>
              </div>
            </Section>

            <Section n={2} title="Waktu & tempat" description="Zona waktu selalu WIB (Asia/Jakarta)." where="Halaman detail, kartu acara, dan file kalender">
              <Switch label="Jam belum diumumkan (tampilkan tanggal saja)" checked={d.dateOnly} onCheckedChange={setDateOnly} />
              <div className="grid gap-5 sm:grid-cols-2">
                <DateTimeField field="startsAt" label="Mulai" required value={d.startsAt} dateOnly={d.dateOnly} onChange={(v) => v && set('startsAt', v)} />
                <DateTimeField
                  field="endsAt"
                  label="Selesai"
                  optional
                  value={d.endsAt}
                  dateOnly={d.dateOnly}
                  defaultTime={d.dateOnly ? '23:59' : wibTime(d.startsAt)}
                  hint="Opsional. Untuk pameran beberapa hari, isi tanggal terakhirnya."
                  onChange={(v) => set('endsAt', v)}
                />
              </div>
              <div data-field="venue" className="grid gap-5 sm:grid-cols-2">
                <TextField label="Nama tempat" value={d.venue.name} onChange={(v) => set('venue', { ...d.venue, name: v })} />
                <TextField label="Kota" value={d.venue.city} onChange={(v) => set('venue', { ...d.venue, city: v })} />
                <div className="sm:col-span-2">
                  <TextField label="Alamat" value={d.venue.address} onChange={(v) => set('venue', { ...d.venue, address: v })} />
                </div>
                <div className="sm:col-span-2">
                  <TextField label="Link Google Maps" type="url" placeholder="https://www.google.com/maps/…" value={d.venue.mapsUrl} onChange={(v) => set('venue', { ...d.venue, mapsUrl: v.trim() })} />
                </div>
              </div>
              <Button variant="secondary" className="justify-self-start" onClick={() => set('venue', { ...SAJIWA_VENUE })}>
                Pakai tempat SAJIWA
              </Button>
            </Section>

            <Section n={3} title="Teks acara" description="Isi dalam Bahasa Indonesia dan English (tab di atas)." where="Halaman detail acara" href={page}>
              <TxField field="summary" label="Ringkasan" required multiline max={400} hint="Satu atau dua kalimat: kartu acara, pratinjau saat link dibagikan, dan hasil pencarian." value={d.summary} onChange={(v) => set('summary', v)} />
              <TxField field="about" label="Tentang acara" required multiline max={8000} hint="Pisahkan paragraf dengan satu baris kosong. Tulis *kata* untuk huruf miring." value={d.about} onChange={(v) => set('about', v)} />
              <FieldShell label="Bagian tambahan" hint="Misalnya “Yang akan didapat” atau “Info praktis”: paragraf, daftar, atau keduanya.">
                <Repeater
                  field="sections"
                  items={d.sections}
                  onChange={(v) => set('sections', v)}
                  blank={() => ({ title: tx(), text: tx(), list: tx() })}
                  add="Tambah bagian"
                  title={(s, i) => s.title[lang] || `Bagian ${i + 1}`}
                  render={(s, put, i) => (
                    <>
                      <TxField field={`sections.${i}.title`} label="Judul bagian" max={160} value={s.title} onChange={(v) => put({ ...s, title: v })} />
                      <TxField field={`sections.${i}.text`} label="Paragraf" multiline hint="Pisahkan paragraf dengan satu baris kosong." value={s.text} onChange={(v) => put({ ...s, text: v })} />
                      <TxField label="Daftar" multiline hint="Satu poin per baris." value={s.list} onChange={(v) => put({ ...s, list: v })} />
                    </>
                  )}
                />
              </FieldShell>
            </Section>

            <Section n={4} title="Poster" description="Rasio 4:5 (ukuran feed Instagram). Warna utamanya mewarnai halaman acara." where="Kartu acara dan halaman detail">
              <FramedPhotoField field="poster" label="Poster" hint="4:5" slot="aspect-[4/5]" crop="4 / 5" value={d.poster} onChange={(v) => set('poster', v)} />
            </Section>

            <Section n={5} title="Dokumentasi" description="Foto setelah acara selesai, dengan teks alternatif per foto." where="Halaman detail dan bagian Dokumentasi di halaman Events">
              <PhotoList field="gallery" value={d.gallery} onChange={(v) => set('gallery', v)} />
            </Section>

            <Section n={6} title="Sesi & pembicara" description="Bagi acara per sesi, atau isi daftar pembicara saja kalau tidak ada sesi." where="Halaman detail acara">
              <Repeater
                field="sessions"
                items={d.sessions}
                onChange={(v) => set('sessions', v)}
                blank={() => blankSession(wibDate(d.startsAt))}
                add="Tambah sesi"
                title={(s, i) => s.name || `Sesi ${i + 1}`}
                render={(s, put) => (
                  <>
                    <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_220px]">
                      <TextField label="Nama sesi" placeholder="Talkshow" value={s.name} onChange={(v) => put({ ...s, name: v })} />
                      <FieldShell label="Format">
                        <Select aria-label="Format sesi" className="w-full" value={s.format} onValueChange={(v) => put({ ...s, format: String(v) as EventSession['format'] })} items={options(EVENT_FORMATS, EVENT_FORMAT_LABEL)} />
                      </FieldShell>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <DateTimeField label="Mulai sesi" value={s.startsAt} onChange={(v) => v && put({ ...s, startsAt: v })} />
                      <DateTimeField label="Selesai sesi" value={s.endsAt} onChange={(v) => v && put({ ...s, endsAt: v })} />
                    </div>
                    <NamesField label="Pembicara" placeholder="Satu nama per baris" value={s.speakers} onChange={(v) => put({ ...s, speakers: v })} />
                  </>
                )}
              />
              {d.sessions.length === 0 && (
                <NamesField field="speakers" label="Pembicara atau pemandu" hint="Untuk acara tanpa sesi. Satu nama per baris." value={d.speakers} onChange={(v) => set('speakers', v)} />
              )}
            </Section>

            <Section n={7} title="Penyelenggara" description="Nama, Instagram, dan website setiap penyelenggara." where="Halaman detail acara">
              <Repeater
                field="hosts"
                items={d.hosts}
                onChange={(v) => set('hosts', v)}
                blank={() => ({ name: '', instagram: '', url: '' })}
                add="Tambah penyelenggara"
                title={(h, i) => h.name || `Penyelenggara ${i + 1}`}
                render={(h, put) => (
                  <div className="grid gap-5 sm:grid-cols-3">
                    <TextField label="Nama" value={h.name} onChange={(v) => put({ ...h, name: v })} />
                    <TextField label="Instagram" type="url" placeholder="https://www.instagram.com/…" value={h.instagram} onChange={(v) => put({ ...h, instagram: v.trim() })} />
                    <TextField label="Website" type="url" placeholder="https://…" value={h.url} onChange={(v) => put({ ...h, url: v.trim() })} />
                  </div>
                )}
              />
              {!d.hosts.some((h) => h.name === SAJIWA_HOST.name) && (
                <Button variant="secondary" className="justify-self-start" onClick={() => set('hosts', [...d.hosts, { ...SAJIWA_HOST }])}>
                  Tambah SAJIWA
                </Button>
              )}
            </Section>

            <Section n={8} title="Pendaftaran" description="Acara yang sudah lewat otomatis tampil selesai di website." where="Tombol daftar di halaman detail">
              <FieldShell label="Status pendaftaran">
                <Select aria-label="Status pendaftaran" className="w-full sm:w-72" value={d.registration} onValueChange={(v) => set('registration', String(v) as EventContent['registration'])} items={options(REGISTRATIONS, REGISTRATION_LABEL)} />
              </FieldShell>
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="Link Luma" type="url" placeholder="https://lu.ma/…" value={d.lumaUrl} onChange={(v) => set('lumaUrl', v.trim())} />
                <TextField label="Link pendaftaran lain" type="url" placeholder="https://…" value={d.registrationUrl} onChange={(v) => set('registrationUrl', v.trim())} />
              </div>
              <p className="text-xs text-kumo-subtle">Tanpa link, pendaftaran yang dibuka diarahkan ke WhatsApp SAJIWA.</p>
            </Section>
          </div>
          <LeaveDialog editor={e} />
        </Page>
      </SuggestContext.Provider>
    </EditLangProvider>
  )
}
```

- [ ] **Step 2: Pasang route Events di `admin/src/App.tsx`**

```bash
python - <<'EOF'
import sys; sys.path.insert(0, '/tmp'); from sj_edit import edit
edit('admin/src/App.tsx', [
("import { Overview } from './pages/Overview'\n", "import { Overview } from './pages/Overview'\nimport { ContentList } from './pages/ContentList'\n"),
("const pages = {\n  media: () => import('./pages/Media'),", "const pages = {\n  eventEditor: () => import('./pages/EventEditor'),\n  media: () => import('./pages/Media'),"),
("const Media = lazyPage(pages.media)", "const EventEditor = lazyPage(pages.eventEditor)\nconst Media = lazyPage(pages.media)"),
("          <Route path=\"/\" element={<Overview />} />\n",
 "          <Route path=\"/\" element={<Overview />} />\n          <Route path=\"/events\" element={<ContentList key=\"event\" kind=\"event\" />} />\n          <Route path=\"/events/:id\" element={<EventEditor />} />\n"),
])
EOF
```

`key` di `ContentList` membuat daftar Events dan Careers tidak berbagi isi pencarian dan tab saat berpindah menu.

- [ ] **Step 3: Build**

```bash
cd admin && npm run build
```
Expected: lolos.

- [ ] **Step 4: Cek cepat di browser (opsional untuk subagent ini, wajib di Grup F)** — `cd admin && npm run dev` di latar belakang, login `sajiwa` / `<password-lokal>` di `http://localhost:5174/events`, buat "Acara baru", isi judul, Simpan draft, pastikan URL berganti ke `/events/<id>`. Matikan dev server setelahnya.

- [ ] **Step 5: Checkpoint** — `git status --short` (tanpa commit).

---

## Grup E — Careers dan pengaturan halaman

### Tugas 12: Editor lowongan

**Files:**
- Create: `admin/src/pages/RoleEditor.tsx`

- [ ] **Step 1: Tulis `admin/src/pages/RoleEditor.tsx`**

```tsx
import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Empty, LinkButton, Loader, Select, Switch } from '@cloudflare/kumo'
import { ArrowLeft } from '@phosphor-icons/react'
import { ARRANGEMENTS, blankRole, competencyKeys, JOB_TYPES, slugify, type CareersPage, type Lang, type RoleContent, type Tx } from '../../../shared/content'
import { roleIssues } from '../../../shared/checklist'
import { EditLangProvider, FieldShell, LangTabs, Section, SlugField, TextField, TxField } from '../components/Fields'
import { LeaveDialog } from '../components/LeaveDialog'
import { PublishPanel } from '../components/PublishPanel'
import { StateBadge } from '../components/StateBadge'
import { Page } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { ARRANGEMENT_LABEL, JOB_TYPE_LABEL, options } from '../lib/labels'
import type { PageRecord } from '../lib/types'
import { mutate, useFetch } from '../lib/useFetch'
import { useRecordEditor } from '../lib/useRecordEditor'

/* One role. Departments and competencies come from the careers page settings; /careers/new opens a blank one. */
export default function RoleEditorPage() {
  const { id } = useParams()
  return <RoleEditor key={id} id={id} />
}

function RoleEditor({ id }: { id: string | undefined }) {
  const navigate = useNavigate()
  const careers = useFetch<PageRecord<CareersPage>>('/pages/careers')
  const live = careers.data?.published ?? null
  const loaded = !!careers.data
  // the Worker checks a role against the live careers page; until that has loaded there is nothing to say
  const check = useCallback((r: RoleContent) => (loaded ? roleIssues(r, live) : []), [loaded, live])
  const e = useRecordEditor<RoleContent>('role', id, blankRole, check)
  const [lang, setLang] = useState<Lang>('id')
  const [slugTouched, setSlugTouched] = useState(!e.isNew)
  const d = e.draft

  if (e.error)
    return (
      <Page title="Lowongan" aside={false}>
        <Empty title="Lowongan tidak bisa dibuka" description={e.error.message} contents={<LinkButton href="/careers" icon={ArrowLeft}>Kembali ke daftar</LinkButton>} />
      </Page>
    )
  if (!d)
    return (
      <div className="grid place-items-center py-32">
        <Loader size="lg" />
      </div>
    )

  const set = <K extends keyof RoleContent>(k: K, v: RoleContent[K]) => e.update((x) => ({ ...x, [k]: v }))
  const locked = !!e.meta?.published
  const name = d.title.id || d.title.en
  const setTitle = (t: Tx) => e.update((x) => ({ ...x, title: t, ...(slugTouched || locked ? {} : { slug: slugify(t.en || t.id) }) }))

  const draftPage = careers.data?.draft
  const liveDepts = new Set(live?.departments.map((x) => x.key) ?? [])
  const liveComps = new Set(live ? competencyKeys(live) : [])
  const deptItems: Record<string, string> = {
    none: 'Pilih departemen',
    ...Object.fromEntries((draftPage?.departments ?? []).filter((x) => x.key).map((x) => [x.key, `${x.label.id || x.label.en}${liveDepts.has(x.key) ? '' : ' (belum di-publish)'}`])),
  }
  if (d.department && !deptItems[d.department]) deptItems[d.department] = `${d.department} (sudah tidak ada di Halaman Careers)`
  const toggle = (key: string) => set('competencies', d.competencies.includes(key) ? d.competencies.filter((k) => k !== key) : [...d.competencies, key])

  return (
    <EditLangProvider value={{ lang, setLang }}>
      <Page
        wide
        responsiveAside
        sticky
        title={name || 'Lowongan baru'}
        pill={e.meta && <StateBadge state={e.meta.state} dirty={!!e.meta.dirty || e.unsaved} />}
        back={{ label: 'Careers', href: '/careers' }}
        tabs={<LangTabs lang={lang} setLang={setLang} />}
        aside={
          <PublishPanel
            kind="role"
            id={e.meta?.id ?? null}
            title={name || 'Tanpa judul'}
            slug={e.meta?.slug ?? d.slug}
            state={e.meta?.state ?? 'draft'}
            dirty={!!e.meta?.dirty}
            isNew={e.isNew}
            unsaved={e.unsaved}
            saving={e.saving}
            savedAt={e.savedAt}
            saveError={e.saveError}
            issues={e.issues}
            publishedAt={e.meta?.published_at ?? null}
            onSave={() => e.save()}
            onStateChange={(s, at) => (e.setState(s, at ? { published_at: at, dirty: 0, published: d } : {}), mutate('/roles'))}
            onRemoved={() => navigate('/careers')}
          />
        }
      >
        <div className="grid gap-6">
          <Section n={1} title="Dasar" description="Nama posisi dan alamatnya di halaman Careers." where="Daftar lowongan di halaman Careers" href={`${PUBLIC_SITE}/id/careers`}>
            <TxField field="title" label="Nama posisi" required max={160} value={d.title} onChange={setTitle} />
            <SlugField
              field="slug"
              label="Alamat (anchor)"
              prefix="/careers#posisi-"
              value={d.slug}
              locked={locked}
              hint="Terisi otomatis dari nama posisi (English). Setelah di-publish, alamat dikunci."
              onChange={(v) => (setSlugTouched(true), set('slug', v))}
            />
            <FieldShell label="Lowongan contoh" hint="Untuk presentasi: ditandai Contoh di website.">
              <Switch label="Ini lowongan contoh" checked={d.example} onCheckedChange={(on) => set('example', on)} />
            </FieldShell>
          </Section>

          <Section n={2} title="Detail" description="Departemen, tipe kerja, pengaturan kerja, lokasi, dan tanggal posting.">
            <FieldShell
              field="department"
              label="Departemen"
              hint={
                <>
                  Daftarnya diatur di <Link to="/careers/settings" className="font-medium text-kumo-link hover:underline">Pengaturan Halaman Careers</Link>. Departemen baru perlu di-publish di sana dulu.
                </>
              }
            >
              <Select aria-label="Departemen" className="w-full sm:w-80" value={d.department || 'none'} onValueChange={(v) => set('department', String(v) === 'none' ? '' : String(v))} items={deptItems} />
            </FieldShell>
            <div className="grid gap-5 sm:grid-cols-3">
              <FieldShell label="Tipe kerja">
                <Select aria-label="Tipe kerja" className="w-full" value={d.type} onValueChange={(v) => set('type', String(v) as RoleContent['type'])} items={options(JOB_TYPES, JOB_TYPE_LABEL)} />
              </FieldShell>
              <FieldShell label="Pengaturan kerja">
                <Select aria-label="Pengaturan kerja" className="w-full" value={d.arrangement} onValueChange={(v) => set('arrangement', String(v) as RoleContent['arrangement'])} items={options(ARRANGEMENTS, ARRANGEMENT_LABEL)} />
              </FieldShell>
              <TextField field="location" label="Lokasi" value={d.location} onChange={(v) => set('location', v)} />
            </div>
            <TextField field="posted" label="Tanggal posting" type="date" hint="Lowongan terbaru tampil paling atas." value={d.posted} onChange={(v) => v && set('posted', v)} />
          </Section>

          <Section n={3} title="Kompetensi utama" description="Pilih kompetensi yang paling dibutuhkan, dari nilai IDEAS di Pengaturan Halaman Careers." where="Di bawah ringkasan lowongan">
            <div data-field="competencies" className="grid gap-4">
              {(draftPage?.values.items ?? []).map((v, vi) => (
                <fieldset key={vi} className="grid gap-2">
                  <legend className="mb-1 text-sm font-medium text-kumo-default">
                    {v.letter} · {v.title.id || v.title.en}
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {v.competencies
                      .filter((c) => c.key)
                      .map((c) => {
                        const on = d.competencies.includes(c.key)
                        return (
                          <button
                            key={c.key}
                            type="button"
                            aria-pressed={on}
                            onClick={() => toggle(c.key)}
                            className={`rounded-full px-3 py-1.5 text-sm ring-1 transition ${on ? 'bg-kumo-brand text-white ring-kumo-brand' : 'bg-kumo-base text-kumo-default ring-kumo-line hover:bg-kumo-tint'}`}
                          >
                            {c.name}
                            {!liveComps.has(c.key) && <span className="opacity-70"> (belum di-publish)</span>}
                          </button>
                        )
                      })}
                  </div>
                </fieldset>
              ))}
              {!draftPage?.values.items.length && (
                <p className="text-sm text-kumo-subtle">
                  Belum ada nilai IDEAS. Isi dulu di <Link to="/careers/settings" className="font-medium text-kumo-link hover:underline">Pengaturan Halaman Careers</Link>.
                </p>
              )}
            </div>
          </Section>

          <Section n={4} title="Teks lowongan" description="Isi dalam Bahasa Indonesia dan English (tab di atas)." where="Kartu lowongan di halaman Careers">
            <TxField field="summary" label="Ringkasan" required multiline max={600} value={d.summary} onChange={(v) => set('summary', v)} />
            <TxField field="duties" label="Tanggung jawab" required multiline hint="Satu tugas per baris." value={d.duties} onChange={(v) => set('duties', v)} />
            <TxField field="qualifications" label="Kualifikasi" required multiline hint="Satu syarat per baris." value={d.qualifications} onChange={(v) => set('qualifications', v)} />
          </Section>
        </div>
        <LeaveDialog editor={e} />
      </Page>
    </EditLangProvider>
  )
}
```

Slug lowongan diambil dari nama posisi **English** (`material-consultant`), sama dengan slug yang dipakai website sekarang.

- [ ] **Step 2: Checkpoint** — `git status --short` (tanpa commit).

---

### Tugas 13: Pengaturan Halaman Careers

**Files:**
- Create: `admin/src/pages/CareersSettings.tsx`

- [ ] **Step 1: Tulis `admin/src/pages/CareersSettings.tsx`**

```tsx
import { useState } from 'react'
import { Button, Empty, LinkButton, Loader, Switch } from '@cloudflare/kumo'
import { ArrowDown, ArrowLeft, ArrowUp } from '@phosphor-icons/react'
import { APPLY_CHANNELS, tx, type CareersPage, type Lang, type TitledText } from '../../../shared/content'
import { careersPageIssues } from '../../../shared/checklist'
import { EditLangProvider, FieldShell, LangTabs, Section, TextField, TxField } from '../components/Fields'
import { FramedPhotoField } from '../components/FocusField'
import { LeaveDialog } from '../components/LeaveDialog'
import { SuggestContext } from '../components/MediaPicker'
import { PreviewDialog } from '../components/PreviewDialog'
import { PagePublishPanel } from '../components/PublishPanel'
import { Repeater } from '../components/Repeater'
import { SaveBar } from '../components/SaveBar'
import { Page } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { ago } from '../lib/format'
import { CHANNEL_LABEL } from '../lib/labels'
import type { ListItem } from '../lib/types'
import { useFetch } from '../lib/useFetch'
import { usePageEditor } from '../lib/usePageEditor'

const titledBlank = (): TitledText => ({ title: tx(), text: tx() })

/** Title + text of one item (a mission, a benefit, a hiring step). */
function TitledFields({ field, value, onChange }: { field: string; value: TitledText; onChange: (v: TitledText) => void }) {
  return (
    <>
      <TxField field={`${field}.title`} label="Judul" max={200} value={value.title} onChange={(title) => onChange({ ...value, title })} />
      <TxField field={`${field}.text`} label="Teks" multiline max={1200} value={value.text} onChange={(text) => onChange({ ...value, text })} />
    </>
  )
}

/* Pengaturan Halaman Careers: every editorial text of the page, the IDEAS values, departments and how to apply. */
export default function CareersSettings() {
  const p = usePageEditor<CareersPage>('careers', careersPageIssues)
  const roles = useFetch<{ items: ListItem[] }>('/roles')
  const [lang, setLang] = useState<Lang>('id')

  if (p.error)
    return (
      <Page title="Halaman Careers" aside={false}>
        <Empty title="Pengaturan tidak bisa dibuka" description={p.error.message} contents={<LinkButton href="/careers" icon={ArrowLeft}>Kembali ke Careers</LinkButton>} />
      </Page>
    )
  const d = p.draft
  if (!d || !p.record)
    return (
      <div className="grid place-items-center py-32">
        <Loader size="lg" />
      </div>
    )

  const meta = (v: Partial<CareersPage['meta']>) => p.update((x) => ({ ...x, meta: { ...x.meta, ...v } }))
  const hero = (v: Partial<CareersPage['hero']>) => p.update((x) => ({ ...x, hero: { ...x.hero, ...v } }))
  const intro = (v: Partial<CareersPage['intro']>) => p.update((x) => ({ ...x, intro: { ...x.intro, ...v } }))
  const values = (v: Partial<CareersPage['values']>) => p.update((x) => ({ ...x, values: { ...x.values, ...v } }))
  const benefits = (v: Partial<CareersPage['benefits']>) => p.update((x) => ({ ...x, benefits: { ...x.benefits, ...v } }))
  const process = (v: Partial<CareersPage['process']>) => p.update((x) => ({ ...x, process: { ...x.process, ...v } }))
  const openings = (v: Partial<CareersPage['openings']>) => p.update((x) => ({ ...x, openings: { ...x.openings, ...v } }))
  const open = (v: Partial<CareersPage['open']>) => p.update((x) => ({ ...x, open: { ...x.open, ...v } }))
  const apply = (v: Partial<CareersPage['apply']>) => p.update((x) => ({ ...x, apply: { ...x.apply, ...v } }))

  // what a role outside Trash still uses cannot be removed here (the Worker refuses it too)
  const active = (roles.data?.items ?? []).filter((r) => r.state !== 'trashed')
  const usedBy = (pick: (r: ListItem) => string[]) => (key: string) => {
    const titles = active.filter((r) => pick(r).includes(key)).map((r) => r.title)
    return titles.length ? `Masih dipakai lowongan: ${titles.join(', ')}` : null
  }
  const deptUse = usedBy((r) => (r.department ? [r.department] : []))
  const compUse = usedBy((r) => JSON.parse(r.competencies ?? '[]') as string[])

  const channels = d.apply.channels
  const rows = [...channels, ...APPLY_CHANNELS.filter((c) => !channels.includes(c))]
  const moveChannel = (i: number, by: number) => {
    const next = [...channels]
    const [x] = next.splice(i, 1)
    next.splice(i + by, 0, x)
    apply({ channels: next })
  }
  const site = `${PUBLIC_SITE}/id/careers`

  return (
    <EditLangProvider value={{ lang, setLang }}>
      <SuggestContext.Provider value={{ owner: 'Halaman Careers', group: 'Careers' }}>
        <Page
          wide
          responsiveAside
          sticky
          title="Halaman Careers"
          description="Teks, foto, nilai IDEAS, departemen, dan cara melamar di halaman Careers."
          back={{ label: 'Careers', href: '/careers' }}
          tabs={<LangTabs lang={lang} setLang={setLang} />}
          aside={
            <PagePublishPanel
              pageKey="careers"
              record={p.record}
              unsaved={p.unsaved}
              saving={p.saving}
              publishing={p.publishing}
              issues={p.issues}
              onSave={p.save}
              onPublish={p.publish}
              onPreview={() => void p.preview(lang)}
            />
          }
        >
          <div className="grid gap-6">
            <Section n={1} id="seo" title="SEO" description="Judul tab browser dan teks di hasil pencarian Google." where="Tab browser dan Google">
              <TxField field="meta.title" label="Judul halaman" required max={120} value={d.meta.title} onChange={(title) => meta({ title })} />
              <TxField field="meta.description" label="Deskripsi" required multiline max={300} value={d.meta.description} onChange={(description) => meta({ description })} />
            </Section>

            <Section n={2} id="hero" title="Hero" description="Bagian paling atas halaman. Tulis *kata* untuk huruf miring." where="Atas halaman Careers" href={site}>
              <TxField field="hero.kicker" label="Label kecil" required max={80} value={d.hero.kicker} onChange={(kicker) => hero({ kicker })} />
              <TxField field="hero.title" label="Judul" required max={160} value={d.hero.title} onChange={(title) => hero({ title })} />
              <TxField field="hero.description" label="Deskripsi" required multiline max={400} value={d.hero.description} onChange={(description) => hero({ description })} />
              <TxField field="hero.cta" label="Teks tombol" required max={60} value={d.hero.cta} onChange={(cta) => hero({ cta })} />
              <FramedPhotoField field="hero.photo" label="Foto hero" slot="aspect-[16/9]" crop="16 / 9" value={d.hero.photo} onChange={(photo) => hero({ photo })} />
            </Section>

            <Section n={3} id="visi-misi" title="Visi & Misi" where="Bagian Visi & Misi" href={site}>
              <TxField field="intro.kicker" label="Label kecil" required max={80} value={d.intro.kicker} onChange={(kicker) => intro({ kicker })} />
              <TxField field="intro.title" label="Judul" required max={200} value={d.intro.title} onChange={(title) => intro({ title })} />
              <TxField field="intro.lead" label="Visi" required multiline max={600} value={d.intro.lead} onChange={(lead) => intro({ lead })} />
              <TxField field="intro.text" label="Makna nama SAJIWA" required multiline max={1200} value={d.intro.text} onChange={(text) => intro({ text })} />
              <TxField field="intro.missionLabel" label="Label daftar misi" required max={80} value={d.intro.missionLabel} onChange={(missionLabel) => intro({ missionLabel })} />
              <FieldShell label="Misi" hint="Misi terakhir adalah misi tentang tim; di website diberi label dan catatan di bawah ini.">
                <Repeater
                  field="intro.missions"
                  items={d.intro.missions}
                  onChange={(missions) => intro({ missions })}
                  blank={titledBlank}
                  add="Tambah misi"
                  title={(m, i) => m.title[lang] || `Misi ${i + 1}`}
                  render={(m, put, i) => <TitledFields field={`intro.missions.${i}`} value={m} onChange={put} />}
                />
              </FieldShell>
              <TxField field="intro.teamLabel" label="Label misi tim" required max={120} value={d.intro.teamLabel} onChange={(teamLabel) => intro({ teamLabel })} />
              <TxField field="intro.teamNote" label="Catatan misi tim" required max={200} value={d.intro.teamNote} onChange={(teamNote) => intro({ teamNote })} />
            </Section>

            <Section n={4} id="ideas" title="Nilai IDEAS" description="Huruf, nama nilai, perilaku, dan kompetensi dengan definisinya. Nama nilai di bahasa lain tampil kecil di bawahnya." where="Bagian nilai inti" href={site}>
              <TxField field="values.kicker" label="Label kecil" required max={80} value={d.values.kicker} onChange={(kicker) => values({ kicker })} />
              <TxField field="values.title" label="Judul" required max={200} value={d.values.title} onChange={(title) => values({ title })} />
              <TxField field="values.lead" label="Paragraf pembuka" required multiline max={600} value={d.values.lead} onChange={(lead) => values({ lead })} />
              <Repeater
                field="values.items"
                items={d.values.items}
                onChange={(items) => values({ items })}
                blank={() => ({ letter: '', title: tx(), behaviours: tx(), competencies: [] })}
                add="Tambah nilai"
                title={(v, i) => `${v.letter || '?'} · ${v.title[lang] || `Nilai ${i + 1}`}`}
                locked={(v) => v.competencies.map((c) => (c.key ? compUse(c.key) : null)).find(Boolean) ?? null}
                render={(v, put, i) => (
                  <>
                    <div className="grid gap-5 sm:grid-cols-[96px_minmax(0,1fr)]">
                      <TextField field={`values.items.${i}.letter`} label="Huruf" value={v.letter} onChange={(letter) => put({ ...v, letter: letter.toUpperCase().slice(0, 3) })} />
                      <TxField field={`values.items.${i}.title`} label="Nama nilai" max={160} value={v.title} onChange={(title) => put({ ...v, title })} />
                    </div>
                    <TxField field={`values.items.${i}.behaviours`} label="Perilaku" multiline hint="Satu perilaku per baris." value={v.behaviours} onChange={(behaviours) => put({ ...v, behaviours })} />
                    <FieldShell label="Kompetensi">
                      <Repeater
                        field={`values.items.${i}.competencies`}
                        items={v.competencies}
                        onChange={(competencies) => put({ ...v, competencies })}
                        blank={() => ({ key: '', name: '', text: tx() })}
                        add="Tambah kompetensi"
                        max={6}
                        title={(c, j) => c.name || `Kompetensi ${j + 1}`}
                        locked={(c) => (c.key ? compUse(c.key) : null)}
                        render={(c, putC, j) => (
                          <>
                            <TextField label="Nama" hint="Tetap dalam bahasa Inggris di kedua bahasa, seperti di dokumen nilai inti." value={c.name} onChange={(name) => putC({ ...c, name })} />
                            <TxField field={`values.items.${i}.competencies.${j}.text`} label="Definisi" multiline max={400} value={c.text} onChange={(text) => putC({ ...c, text })} />
                          </>
                        )}
                      />
                    </FieldShell>
                  </>
                )}
              />
            </Section>

            <Section n={5} id="benefit" title="Benefit" where="Bagian benefit" href={site}>
              <TxField field="benefits.kicker" label="Label kecil" required max={80} value={d.benefits.kicker} onChange={(kicker) => benefits({ kicker })} />
              <TxField field="benefits.title" label="Judul" required max={200} value={d.benefits.title} onChange={(title) => benefits({ title })} />
              <TxField field="benefits.lead" label="Paragraf pembuka" required multiline max={600} value={d.benefits.lead} onChange={(lead) => benefits({ lead })} />
              <FramedPhotoField field="benefits.photo" label="Foto benefit" crop="4 / 3" value={d.benefits.photo} onChange={(photo) => benefits({ photo })} />
              <FieldShell label="Poin benefit">
                <Repeater
                  field="benefits.items"
                  items={d.benefits.items}
                  onChange={(items) => benefits({ items })}
                  blank={titledBlank}
                  add="Tambah benefit"
                  title={(b, i) => b.title[lang] || `Benefit ${i + 1}`}
                  render={(b, put, i) => <TitledFields field={`benefits.items.${i}`} value={b} onChange={put} />}
                />
              </FieldShell>
              <Switch label="Daftar benefit ini masih contoh" checked={d.benefits.example} onCheckedChange={(example) => benefits({ example })} />
              {d.benefits.example && <TxField field="benefits.note" label="Catatan di bawah daftar" required max={300} value={d.benefits.note} onChange={(note) => benefits({ note })} />}
            </Section>

            <Section n={6} id="proses" title="Proses rekrutmen" where="Bagian proses rekrutmen" href={site}>
              <TxField field="process.kicker" label="Label kecil" required max={80} value={d.process.kicker} onChange={(kicker) => process({ kicker })} />
              <TxField field="process.title" label="Judul" required max={200} value={d.process.title} onChange={(title) => process({ title })} />
              <TxField field="process.lead" label="Paragraf pembuka" required multiline max={600} value={d.process.lead} onChange={(lead) => process({ lead })} />
              <FieldShell label="Langkah">
                <Repeater
                  field="process.steps"
                  items={d.process.steps}
                  onChange={(steps) => process({ steps })}
                  blank={titledBlank}
                  add="Tambah langkah"
                  title={(s, i) => s.title[lang] || `Langkah ${i + 1}`}
                  render={(s, put, i) => <TitledFields field={`process.steps.${i}`} value={s} onChange={put} />}
                />
              </FieldShell>
            </Section>

            <Section n={7} id="lowongan" title="Daftar lowongan" description="Teks di atas daftar lowongan, dan yang tampil saat tidak ada lowongan." where="Bagian lowongan" href={`${site}#lowongan`}>
              <TxField field="openings.kicker" label="Label kecil" required max={80} value={d.openings.kicker} onChange={(kicker) => openings({ kicker })} />
              <TxField field="openings.title" label="Judul" required max={200} value={d.openings.title} onChange={(title) => openings({ title })} />
              <TxField field="openings.lead" label="Paragraf pembuka" required multiline max={600} value={d.openings.lead} onChange={(lead) => openings({ lead })} />
              <TxField field="openings.empty.title" label="Saat tidak ada lowongan: judul" required max={200} value={d.openings.empty.title} onChange={(title) => openings({ empty: { ...d.openings.empty, title } })} />
              <TxField field="openings.empty.text" label="Saat tidak ada lowongan: teks" required multiline max={1200} value={d.openings.empty.text} onChange={(text) => openings({ empty: { ...d.openings.empty, text } })} />
            </Section>

            <Section n={8} id="lamaran-terbuka" title="Lamaran terbuka" description="Untuk pelamar yang belum menemukan posisi yang cocok." where="Di bawah daftar lowongan">
              <TxField field="open.title" label="Judul" required max={160} value={d.open.title} onChange={(title) => open({ title })} />
              <TxField field="open.text" label="Teks" required multiline max={600} value={d.open.text} onChange={(text) => open({ text })} />
              <TxField field="open.message" label="Pesan WhatsApp/email yang sudah terisi" required multiline max={400} value={d.open.message} onChange={(message) => open({ message })} />
              <TxField field="open.subject" label="Subjek email" required max={160} value={d.open.subject} onChange={(subject) => open({ subject })} />
            </Section>

            <Section n={9} id="departemen" title="Departemen" description="Pilihan departemen di editor lowongan. Departemen yang masih dipakai lowongan tidak bisa dihapus.">
              <Repeater
                field="departments"
                items={d.departments}
                onChange={(departments) => p.update((x) => ({ ...x, departments }))}
                blank={() => ({ key: '', label: tx() })}
                add="Tambah departemen"
                title={(x, i) => x.label[lang] || `Departemen ${i + 1}`}
                locked={(x) => (x.key ? deptUse(x.key) : null)}
                render={(x, put, i) => <TxField field={`departments.${i}.label`} label="Nama departemen" max={80} value={x.label} onChange={(label) => put({ ...x, label })} />}
              />
            </Section>

            <Section n={10} id="melamar" title="Cara melamar" description="Tombol lamaran di setiap lowongan dan di lamaran terbuka. Yang paling atas jadi tombol utama.">
              <FieldShell field="apply.channels" label="Saluran lamaran">
                <div className="grid gap-2">
                  {rows.map((c) => {
                    const i = channels.indexOf(c)
                    return (
                      <div key={c} className="flex items-center gap-2 rounded-lg px-3 py-2 ring-1 ring-kumo-line">
                        <Switch label={CHANNEL_LABEL[c]} checked={i >= 0} onCheckedChange={(on) => apply({ channels: on ? [...channels, c] : channels.filter((x) => x !== c) })} />
                        <span className="flex-1" />
                        {i === 0 && <span className="text-xs text-kumo-subtle">Tombol utama</span>}
                        {i >= 0 && (
                          <>
                            <Button variant="ghost" size="sm" shape="square" aria-label={`Naikkan ${CHANNEL_LABEL[c]}`} icon={<ArrowUp size={15} />} disabled={i === 0} onClick={() => moveChannel(i, -1)} />
                            <Button variant="ghost" size="sm" shape="square" aria-label={`Turunkan ${CHANNEL_LABEL[c]}`} icon={<ArrowDown size={15} />} disabled={i === channels.length - 1} onClick={() => moveChannel(i, 1)} />
                          </>
                        )}
                      </div>
                    )
                  })}
                </div>
              </FieldShell>
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  field="apply.whatsapp"
                  label="Nomor WhatsApp Careers"
                  prefix="+"
                  placeholder="62811…"
                  hint="Angka saja, diawali 62. Kosong = nomor WhatsApp utama website."
                  value={d.apply.whatsapp}
                  onChange={(v) => apply({ whatsapp: v.replace(/\D/g, '') })}
                />
                <TextField field="apply.email" label="Email lamaran" type="email" placeholder="careers@sajiwa.co.id" value={d.apply.email} onChange={(email) => apply({ email: email.trim() })} />
                <div className="sm:col-span-2">
                  <TextField field="apply.formUrl" label="Link Google Form" type="url" placeholder="https://forms.gle/…" hint="Kosong = tombol Google Form tampil “belum tersedia”." value={d.apply.formUrl} onChange={(formUrl) => apply({ formUrl: formUrl.trim() })} />
                </div>
              </div>
              <TxField field="apply.message" label="Pesan lamaran (WhatsApp dan email)" required multiline max={400} hint="Tulis {role} di tempat nama posisi." value={d.apply.message} onChange={(message) => apply({ message })} />
              <TxField field="apply.subject" label="Subjek email lamaran" required max={160} hint="Tulis {role} di tempat nama posisi." value={d.apply.subject} onChange={(subject) => apply({ subject })} />
            </Section>
          </div>
          <SaveBar dirty={p.unsaved} saving={p.saving} onSave={() => void p.save()} onUndo={p.undo} saved={p.record.saved ? `Tersimpan ${ago(p.record.updated_at)}` : 'Belum pernah disimpan'} />
          <LeaveDialog editor={p.leave} />
          <PreviewDialog url={p.previewUrl} onClose={p.closePreview} />
        </Page>
      </SuggestContext.Provider>
    </EditLangProvider>
  )
}
```

- [ ] **Step 2: Checkpoint** — `git status --short` (tanpa commit).

---

### Tugas 14: Pengaturan Halaman Events dan route Careers

**Files:**
- Create: `admin/src/pages/EventsSettings.tsx`
- Modify: `admin/src/App.tsx`

- [ ] **Step 1: Tulis `admin/src/pages/EventsSettings.tsx`**

```tsx
import { useState } from 'react'
import { Empty, LinkButton, Loader } from '@cloudflare/kumo'
import { ArrowLeft } from '@phosphor-icons/react'
import type { EventsPage, Lang } from '../../../shared/content'
import { eventsPageIssues } from '../../../shared/checklist'
import { EditLangProvider, LangTabs, Section, TxField } from '../components/Fields'
import { FramedPhotoField } from '../components/FocusField'
import { LeaveDialog } from '../components/LeaveDialog'
import { SuggestContext } from '../components/MediaPicker'
import { PreviewDialog } from '../components/PreviewDialog'
import { PagePublishPanel } from '../components/PublishPanel'
import { SaveBar } from '../components/SaveBar'
import { Page } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { ago } from '../lib/format'
import { usePageEditor } from '../lib/usePageEditor'

/* Pengaturan Halaman Events: SEO, hero, the board, documentation, the follow call, and the events part of the home page. */
export default function EventsSettings() {
  const p = usePageEditor<EventsPage>('events', eventsPageIssues)
  const [lang, setLang] = useState<Lang>('id')

  if (p.error)
    return (
      <Page title="Halaman Events" aside={false}>
        <Empty title="Pengaturan tidak bisa dibuka" description={p.error.message} contents={<LinkButton href="/events" icon={ArrowLeft}>Kembali ke Events</LinkButton>} />
      </Page>
    )
  const d = p.draft
  if (!d || !p.record)
    return (
      <div className="grid place-items-center py-32">
        <Loader size="lg" />
      </div>
    )

  const meta = (v: Partial<EventsPage['meta']>) => p.update((x) => ({ ...x, meta: { ...x.meta, ...v } }))
  const hero = (v: Partial<EventsPage['hero']>) => p.update((x) => ({ ...x, hero: { ...x.hero, ...v } }))
  const board = (v: Partial<EventsPage['board']>) => p.update((x) => ({ ...x, board: { ...x.board, ...v } }))
  const docs = (v: Partial<EventsPage['docs']>) => p.update((x) => ({ ...x, docs: { ...x.docs, ...v } }))
  const follow = (v: Partial<EventsPage['follow']>) => p.update((x) => ({ ...x, follow: { ...x.follow, ...v } }))
  const home = (v: Partial<EventsPage['home']>) => p.update((x) => ({ ...x, home: { ...x.home, ...v } }))
  const site = `${PUBLIC_SITE}/id/events`

  return (
    <EditLangProvider value={{ lang, setLang }}>
      <SuggestContext.Provider value={{ owner: 'Halaman Events', group: 'Events' }}>
        <Page
          wide
          responsiveAside
          sticky
          title="Halaman Events"
          description="Teks dan foto halaman Events & Activity, serta bagian acara di Beranda."
          back={{ label: 'Events', href: '/events' }}
          tabs={<LangTabs lang={lang} setLang={setLang} />}
          aside={
            <PagePublishPanel
              pageKey="events"
              record={p.record}
              unsaved={p.unsaved}
              saving={p.saving}
              publishing={p.publishing}
              issues={p.issues}
              onSave={p.save}
              onPublish={p.publish}
              onPreview={() => void p.preview(lang)}
            />
          }
        >
          <div className="grid gap-6">
            <Section n={1} title="SEO" description="Judul tab browser dan teks di hasil pencarian Google." where="Tab browser dan Google">
              <TxField field="meta.title" label="Judul halaman" required max={120} value={d.meta.title} onChange={(title) => meta({ title })} />
              <TxField field="meta.description" label="Deskripsi" required multiline max={300} value={d.meta.description} onChange={(description) => meta({ description })} />
            </Section>

            <Section n={2} title="Hero" description="Bagian paling atas halaman. Tulis *kata* untuk huruf miring." where="Atas halaman Events" href={site}>
              <TxField field="hero.kicker" label="Label kecil" required max={80} value={d.hero.kicker} onChange={(kicker) => hero({ kicker })} />
              <TxField field="hero.title" label="Judul" required max={160} value={d.hero.title} onChange={(title) => hero({ title })} />
              <TxField field="hero.description" label="Deskripsi" required multiline max={400} value={d.hero.description} onChange={(description) => hero({ description })} />
              <FramedPhotoField field="hero.photo" label="Foto hero" slot="aspect-[16/9]" crop="16 / 9" value={d.hero.photo} onChange={(photo) => hero({ photo })} />
            </Section>

            <Section n={3} title="Papan acara" description="Judul daftar acara, dan teks saat belum ada acara mendatang." where="Daftar acara" href={site}>
              <TxField field="board.kicker" label="Label kecil" required max={80} value={d.board.kicker} onChange={(kicker) => board({ kicker })} />
              <TxField field="board.title" label="Judul" required max={160} value={d.board.title} onChange={(title) => board({ title })} />
              <TxField field="board.empty" label="Saat kosong: judul" required max={200} value={d.board.empty} onChange={(empty) => board({ empty })} />
              <TxField field="board.emptyNote" label="Saat kosong: catatan" required max={300} value={d.board.emptyNote} onChange={(emptyNote) => board({ emptyNote })} />
            </Section>

            <Section n={4} title="Dokumentasi" where="Bagian foto acara yang sudah lewat" href={site}>
              <TxField field="docs.kicker" label="Label kecil" required max={80} value={d.docs.kicker} onChange={(kicker) => docs({ kicker })} />
              <TxField field="docs.title" label="Judul" required max={160} value={d.docs.title} onChange={(title) => docs({ title })} />
            </Section>

            <Section n={5} title="Ajakan follow" description="Ajakan mengikuti Instagram dan pesan WhatsApp yang sudah terisi." where="Bawah halaman Events" href={site}>
              <TxField field="follow.kicker" label="Label kecil" required max={80} value={d.follow.kicker} onChange={(kicker) => follow({ kicker })} />
              <TxField field="follow.heading" label="Judul" required max={200} value={d.follow.heading} onChange={(heading) => follow({ heading })} />
              <TxField field="follow.message" label="Pesan WhatsApp" required multiline max={400} value={d.follow.message} onChange={(message) => follow({ message })} />
            </Section>

            <Section n={6} title="Bagian acara di Beranda" where="Beranda" href={`${PUBLIC_SITE}/id`}>
              <TxField field="home.title" label="Judul" required max={200} value={d.home.title} onChange={(title) => home({ title })} />
              <TxField field="home.description" label="Deskripsi" required multiline max={1200} value={d.home.description} onChange={(description) => home({ description })} />
            </Section>
          </div>
          <SaveBar dirty={p.unsaved} saving={p.saving} onSave={() => void p.save()} onUndo={p.undo} saved={p.record.saved ? `Tersimpan ${ago(p.record.updated_at)}` : 'Belum pernah disimpan'} />
          <LeaveDialog editor={p.leave} />
          <PreviewDialog url={p.previewUrl} onClose={p.closePreview} />
        </Page>
      </SuggestContext.Provider>
    </EditLangProvider>
  )
}
```

- [ ] **Step 2: Route Careers dan dua pengaturan halaman di `admin/src/App.tsx`**

```bash
python - <<'EOF'
import sys; sys.path.insert(0, '/tmp'); from sj_edit import edit
edit('admin/src/App.tsx', [
("  eventEditor: () => import('./pages/EventEditor'),\n",
 "  eventEditor: () => import('./pages/EventEditor'),\n  eventsSettings: () => import('./pages/EventsSettings'),\n  roleEditor: () => import('./pages/RoleEditor'),\n  careersSettings: () => import('./pages/CareersSettings'),\n"),
("const EventEditor = lazyPage(pages.eventEditor)\n",
 "const EventEditor = lazyPage(pages.eventEditor)\nconst EventsSettings = lazyPage(pages.eventsSettings)\nconst RoleEditor = lazyPage(pages.roleEditor)\nconst CareersSettings = lazyPage(pages.careersSettings)\n"),
("          <Route path=\"/events/:id\" element={<EventEditor />} />\n",
 "          <Route path=\"/events/settings\" element={<EventsSettings />} />\n          <Route path=\"/events/:id\" element={<EventEditor />} />\n          <Route path=\"/careers\" element={<ContentList key=\"role\" kind=\"role\" />} />\n          <Route path=\"/careers/settings\" element={<CareersSettings />} />\n          <Route path=\"/careers/:id\" element={<RoleEditor />} />\n"),
])
EOF
```

React Router mengutamakan segmen statis, jadi `/events/settings` tidak tertangkap `/events/:id`.

- [ ] **Step 3: Build**

```bash
cd admin && npm run build
```
Expected: lolos.

- [ ] **Step 4: Checkpoint** — `git status --short` (tanpa commit).

---

## Grup F — Ringkasan, navigasi, dokumentasi, dan pemeriksaan akhir

### Tugas 15: Ringkasan, sidebar, dan Ctrl+K

**Files:**
- Modify: `admin/src/pages/Overview.tsx` (ditulis ulang), `admin/src/layout/Shell.tsx`, `admin/src/layout/SearchPalette.tsx` (ditulis ulang)

- [ ] **Step 1: Tulis ulang `admin/src/pages/Overview.tsx`**

```tsx
import { useNavigate } from 'react-router'
import { Button, LayerCard } from '@cloudflare/kumo'
import { Briefcase, CalendarDots, CaretRight, Database, ImagesSquare, Plus } from '@phosphor-icons/react'
import { StateBadge } from '../components/StateBadge'
import { Page } from '../layout/Page'
import { bytes } from '../lib/format'
import { useSession } from '../lib/session'
import type { Counts, Storage } from '../lib/types'
import { useFetch } from '../lib/useFetch'

/** "2 draft · 1 ada perubahan · 1 diturunkan", leaving out what is zero. */
const breakdown = (c: Counts | undefined) =>
  c ? [c.draft && `${c.draft} draft`, c.changed && `${c.changed} ada perubahan`, c.taken_down && `${c.taken_down} diturunkan`].filter(Boolean).join(' · ') || 'tidak ada draft' : ''

const PAGES = [
  { key: 'events', label: 'Halaman Events', where: 'Events & Activity dan bagian acara di Beranda', to: '/events/settings' },
  { key: 'careers', label: 'Halaman Careers', where: 'Visi & misi, nilai IDEAS, benefit, departemen, cara melamar', to: '/careers/settings' },
] as const

/** The first page after sign-in: what is live, what waits, and the two page settings. */
export function Overview() {
  const { user } = useSession()
  const navigate = useNavigate()
  const { data: s } = useFetch<Storage>('/storage')
  const used = s ? s.buckets.reduce((n, b) => n + b.bytes, 0) : undefined

  const tiles = [
    { label: 'Acara tayang', value: s?.events.published, sub: breakdown(s?.events), icon: CalendarDots, to: '/events' },
    { label: 'Lowongan tayang', value: s?.roles.published, sub: breakdown(s?.roles), icon: Briefcase, to: '/careers' },
    { label: 'Foto di Media', value: s?.buckets[0]?.objects, sub: 'dipakai di acara, lowongan, dan halaman', icon: ImagesSquare, to: '/media' },
    { label: 'Penyimpanan foto', value: used === undefined ? undefined : bytes(used), sub: s ? `dari ${bytes(s.quota)} gratis per bulan` : '', icon: Database, to: '/media' },
  ]

  return (
    <Page
      title={`Halo, ${user?.name.split(' ')[0]}`}
      description="Ringkasan konten website SAJIWA."
      actions={
        <>
          <Button icon={Plus} onClick={() => navigate('/events/new')}>
            Acara baru
          </Button>
          <Button icon={Plus} onClick={() => navigate('/careers/new')}>
            Lowongan baru
          </Button>
        </>
      }
    >
      <LayerCard className="mb-6 grid overflow-hidden p-0 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <button
            key={t.label}
            onClick={() => navigate(t.to)}
            className="group border-kumo-hairline p-5 text-left transition hover:bg-kumo-tint max-xl:border-b xl:border-r xl:last:border-r-0 sm:max-xl:odd:border-r"
          >
            <span className="flex items-center gap-2 text-sm text-kumo-subtle">
              <t.icon size={16} /> {t.label}
            </span>
            <span className="mt-2 block text-[28px] font-semibold tabular-nums text-kumo-strong">{t.value ?? '-'}</span>
            <span className="text-xs text-kumo-subtle">{t.sub}</span>
          </button>
        ))}
      </LayerCard>

      <LayerCard className="p-0">
        <LayerCard.Secondary>Pengaturan halaman</LayerCard.Secondary>
        <LayerCard.Primary className="p-0">
          <ul className="divide-y divide-kumo-hairline">
            {PAGES.map((p) => {
              const st = s?.pages.find((x) => x.key === p.key)
              return (
                <li key={p.key}>
                  <button onClick={() => navigate(p.to)} className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-kumo-tint">
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-kumo-strong">{p.label}</span>
                      <span className="block truncate text-xs text-kumo-subtle">{p.where}</span>
                    </span>
                    {st && (st.saved ? <StateBadge state={st.live ? 'published' : 'draft'} dirty={st.dirty} /> : <span className="text-xs text-kumo-subtle">Belum disimpan</span>)}
                    <CaretRight size={14} className="shrink-0 text-kumo-subtle" />
                  </button>
                </li>
              )
            })}
          </ul>
        </LayerCard.Primary>
      </LayerCard>
    </Page>
  )
}
```

- [ ] **Step 2: Menu Konten di `admin/src/layout/Shell.tsx`**

```bash
python - <<'EOF'
import sys; sys.path.insert(0, '/tmp'); from sj_edit import edit
edit('admin/src/layout/Shell.tsx', [
("import { ArrowSquareOut, CaretDown, GearSix, House, ImagesSquare, MagnifyingGlass, List, SignOut, User, UserCircle, UsersThree } from '@phosphor-icons/react'",
 "import { ArrowSquareOut, Briefcase, Browsers, CalendarDots, CaretDown, GearSix, House, ImagesSquare, MagnifyingGlass, List, SignOut, User, UserCircle, UsersThree } from '@phosphor-icons/react'"),
("              <NavItem icon={ImagesSquare} to=\"/media\" active={at('/media')} label=\"Media\" />\n",
 "              <NavItem icon={CalendarDots} to=\"/events\" active={at('/events') && !at('/events/settings')} label=\"Events\" />\n"
 "              <NavItem icon={Briefcase} to=\"/careers\" active={at('/careers')} label=\"Careers\" />\n"
 "              <NavItem icon={Browsers} to=\"/events/settings\" active={at('/events/settings')} label=\"Halaman Events\" />\n"
 "              <NavItem icon={ImagesSquare} to=\"/media\" active={at('/media')} label=\"Media\" />\n"),
])
EOF
```

Halaman Careers tidak punya menu sendiri: tombolnya ada di daftar Careers, Ringkasan, dan Ctrl+K (keputusan desain 14). `at('/careers')` juga menyala di `/careers/settings`.

- [ ] **Step 3: Tulis ulang `admin/src/layout/SearchPalette.tsx`**

```tsx
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Dialog } from '@cloudflare/kumo'
import {
  ArrowDown,
  ArrowElbowDownLeft,
  ArrowRight,
  ArrowUp,
  Briefcase,
  Browsers,
  CalendarDots,
  House,
  ImagesSquare,
  MagnifyingGlass,
  Plus,
  UserCircle,
  UsersThree,
  type Icon,
} from '@phosphor-icons/react'
import { useSession } from '../lib/session'
import { matches } from '../lib/format'
import type { ListItem } from '../lib/types'
import { useFetch } from '../lib/useFetch'
import { stateLabel } from '../components/StateBadge'

/*
 * Ctrl/⌘ K, after Cloudflare's quick search: the dashboard's pages as "Name - kind", then the events and roles
 * whose title or address matches, the current row marked with an arrow, keyboard hints at the bottom.
 */

type Hit = { key: string; label: string; kind: string; to: string; icon: Icon }
type Group = { title: string; hits: Hit[] }

const RECORDS = 6

export function SearchPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const navigate = useNavigate()
  const { user } = useSession()
  const [q, setQ] = useState('')
  const [at, setAt] = useState(0)
  const list = useRef<HTMLDivElement>(null)
  // the lists are fetched only while the palette is open (and then come from the cache)
  const events = useFetch<{ items: ListItem[] }>(open ? '/events' : null)
  const roles = useFetch<{ items: ListItem[] }>(open ? '/roles' : null)

  useEffect(() => {
    if (open) (setQ(''), setAt(0))
  }, [open])

  const groups = useMemo<Group[]>(() => {
    const pages: Hit[] = [
      { key: 'p:/', label: 'Ringkasan', kind: 'Halaman', to: '/', icon: House },
      { key: 'p:/events', label: 'Events', kind: 'Konten', to: '/events', icon: CalendarDots },
      { key: 'p:/events/new', label: 'Acara baru', kind: 'Events', to: '/events/new', icon: Plus },
      { key: 'p:/events/settings', label: 'Halaman Events', kind: 'Pengaturan halaman', to: '/events/settings', icon: Browsers },
      { key: 'p:/careers', label: 'Careers', kind: 'Konten', to: '/careers', icon: Briefcase },
      { key: 'p:/careers/new', label: 'Lowongan baru', kind: 'Careers', to: '/careers/new', icon: Plus },
      { key: 'p:/careers/settings', label: 'Halaman Careers', kind: 'Pengaturan halaman', to: '/careers/settings', icon: Browsers },
      { key: 'p:/media', label: 'Media', kind: 'Konten', to: '/media', icon: ImagesSquare },
      ...(user?.role === 'admin' ? [{ key: 'p:/users', label: 'Pengguna', kind: 'Admin', to: '/users', icon: UsersThree }] : []),
      { key: 'p:/profile', label: 'Profil & password', kind: 'Akun', to: '/profile', icon: UserCircle },
    ]
    if (!q.trim()) return [{ title: 'Halaman', hits: pages }]
    const records = (items: ListItem[] | undefined, noun: string, route: string, icon: Icon): Hit[] =>
      (items ?? [])
        .filter((i) => matches(`${i.title} ${i.slug}`, q))
        .slice(0, RECORDS)
        .map((i) => ({ key: `${route}/${i.id}`, label: i.title || 'Tanpa judul', kind: `${noun} · ${stateLabel[i.state]}`, to: `${route}/${i.id}`, icon }))
    return [
      { title: 'Halaman', hits: pages.filter((h) => matches(`${h.label} ${h.kind}`, q)) },
      { title: 'Acara', hits: records(events.data?.items, 'Acara', '/events', CalendarDots) },
      { title: 'Lowongan', hits: records(roles.data?.items, 'Lowongan', '/careers', Briefcase) },
    ].filter((g) => g.hits.length)
  }, [q, user, events.data, roles.data])

  const flat = groups.flatMap((g) => g.hits)
  useEffect(() => {
    setAt(0)
  }, [q])
  // (a block, not an expression: scrollIntoView returns a promise in newer browsers, and an effect may only return a cleanup)
  useEffect(() => {
    list.current?.querySelector(`[data-i="${at}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [at])

  const go = (h: Hit | undefined) => {
    if (!h) return
    onOpenChange(false)
    navigate(h.to)
  }

  let n = -1
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog size="lg" className="w-[min(680px,94vw)] max-w-none overflow-hidden p-0 flex flex-col">
        <Dialog.Title className="sr-only">Cari cepat</Dialog.Title>
        <div className="flex items-center gap-3 border-b border-kumo-hairline px-5">
          <MagnifyingGlass size={20} className="shrink-0 text-kumo-subtle" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') (e.preventDefault(), setAt((i) => Math.min(flat.length - 1, i + 1)))
              if (e.key === 'ArrowUp') (e.preventDefault(), setAt((i) => Math.max(0, i - 1)))
              if (e.key === 'Enter') (e.preventDefault(), go(flat[at]))
            }}
            placeholder="Cari halaman, acara, atau lowongan…"
            className="h-16 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-kumo-placeholder"
          />
          <kbd className="rounded-md border border-kumo-line px-1.5 py-0.5 font-sans text-xs text-kumo-subtle">Esc</kbd>
        </div>

        <div ref={list} className="min-h-0 flex-1 max-h-[min(56vh,420px)] overflow-y-auto px-2 py-2" role="listbox">
          {flat.length === 0 && <p className="px-3 py-12 text-center text-sm text-kumo-subtle">Tidak ada yang cocok dengan “{q}”.</p>}
          {groups.map((g) => (
            <div key={g.title} className="mb-1">
              <p className="px-3 pb-1 pt-2.5 text-[13px] font-medium text-kumo-subtle">{g.title}</p>
              {g.hits.map((h) => {
                const i = ++n
                const on = i === at
                return (
                  <button
                    key={`${g.title}${h.key}`}
                    data-i={i}
                    role="option"
                    aria-selected={on}
                    onMouseMove={() => setAt(i)}
                    onClick={() => go(h)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[15px] ${on ? 'bg-kumo-tint' : ''}`}
                  >
                    <h.icon size={18} className="shrink-0 text-kumo-subtle" />
                    <span className="min-w-0 truncate text-kumo-strong">{h.label}</span>
                    <span className="hidden shrink-0 text-kumo-subtle sm:inline">- {h.kind}</span>
                    <span className="flex-1" />
                    {on && <ArrowRight size={16} className="shrink-0 text-kumo-subtle" />}
                  </button>
                )
              })}
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-kumo-hairline bg-kumo-recessed/60 px-5 py-3 text-[13px] text-kumo-subtle">
          <span className="flex items-center gap-1.5">
            <Key>
              <ArrowUp size={12} />
            </Key>
            <Key>
              <ArrowDown size={12} />
            </Key>
            untuk pindah
          </span>
          <span className="flex items-center gap-1.5">
            <Key>
              <ArrowElbowDownLeft size={12} />
            </Key>
            untuk membuka
          </span>
        </div>
      </Dialog>
    </Dialog.Root>
  )
}

const Key = ({ children }: { children: ReactNode }) => (
  <kbd className="grid size-6 place-items-center rounded-md border border-kumo-line bg-kumo-base text-kumo-default">{children}</kbd>
)
```

- [ ] **Step 4: Build**

```bash
cd admin && npm run build
```
Expected: lolos.

- [ ] **Step 5: Checkpoint** — `git status --short` (tanpa commit).

---

### Tugas 16: Dokumentasi

**Files:**
- Modify: `admin/README.md`, `README.md` (root, CRLF)

- [ ] **Step 1: `admin/README.md`: baris API dan section "Konten"**

```bash
cat > /tmp/readme_konten.md <<'EOF'
## Konten

| Menu | Isi |
| --- | --- |
| **Events** (`/events`) | Acara: judul, alamat, jenis, waktu WIB (atau tanggal saja), tempat, teks, poster 4:5 dengan titik fokus, dokumentasi, sesi dan pembicara, penyelenggara, pendaftaran |
| **Careers** (`/careers`) | Lowongan: posisi, departemen, tipe dan pengaturan kerja, lokasi, tanggal posting, kompetensi utama, ringkasan, tanggung jawab, kualifikasi |
| **Halaman Events** (`/events/settings`) | SEO, hero, papan acara, dokumentasi, ajakan follow, bagian acara di Beranda |
| **Halaman Careers** (`/careers/settings`, tombol di daftar Careers) | SEO, hero, visi & misi, nilai IDEAS dan kompetensinya, benefit, proses rekrutmen, teks daftar lowongan, lamaran terbuka, departemen, cara melamar |

- **Draft → Publish → Turunkan → Trash.** Simpan draft tidak mengubah website. Publish menyalin draft ke versi tayang;
  mengedit konten yang tayang membuat status "Tayang · ada perubahan" sampai di-publish lagi. Turunkan menyembunyikan dari
  website tanpa menghapus (lowongan yang sudah terisi cukup diturunkan). Trash bisa dipulihkan; hapus permanen hanya dari Trash.
- **Dua bahasa wajib.** Publish ditolak selama ada teks wajib yang kosong di Bahasa Indonesia atau English. Panel Publikasi
  menampilkan daftarnya; klik satu baris untuk langsung ke field-nya (tab bahasa ikut pindah).
- **Alamat terkunci** setelah pertama kali di-publish, supaya link yang sudah dibagikan tidak rusak.
- **Departemen dan kompetensi** diatur di Halaman Careers dan harus sudah di-publish sebelum dipakai lowongan yang di-publish.
  Yang masih dipakai lowongan (di luar Trash) tidak bisa dihapus.
- **Preview** membuat link pratinjau draft yang berlaku 1 jam. Website baru menampilkan draft lewat link itu setelah Rencana 3;
  sebelum itu Preview masih menunjukkan halaman tayang.
- Setiap Publish, Turunkan, dan Trash dari konten yang tayang mengganti `meta.version`, tanda bagi website untuk memuat ulang konten.

EOF
python - <<'EOF'
import sys; sys.path.insert(0, '/tmp'); from sj_edit import edit
konten = open('/tmp/readme_konten.md', encoding='utf-8').read()
edit('admin/README.md', [
("| Dashboard (React + Kumo UI) + API `/api/*` (login, pengguna, foto) + `/media/*` |",
 "| Dashboard (React + Kumo UI) + API `/api/*` (login, pengguna, foto, acara, lowongan, pengaturan halaman, preview) + `/media/*` |"),
("## Foto\n", konten + "## Foto\n"),
])
EOF
```

- [ ] **Step 2: `README.md` root: kalimat status CMS**

```bash
python - <<'EOF'
import sys; sys.path.insert(0, '/tmp'); from sj_edit import edit
edit('README.md', [
("aturannya ada di `admin/README.md`. Saat ini baru fondasi (login, pengguna, foto); modul Events dan Careers menyusul.",
 "aturannya ada di `admin/README.md`. Sudah ada: login, pengguna, foto, acara (Events), lowongan (Careers), serta Pengaturan\n"
 "Halaman Events dan Careers, dengan alur Draft → Publish → Turunkan → Trash dan checklist dua bahasa. Website belum membaca\n"
 "konten CMS; itu Rencana 3 (`docs/superpowers/plans/`)."),
])
EOF
```

- [ ] **Step 3: Checkpoint** — `git status --short` (tanpa commit).

---

### Tugas 17: Pemeriksaan akhir dan cek browser

**Files:** tidak ada yang berubah, kecuali ada temuan (perbaiki di file yang bersangkutan, lalu ulangi langkah yang gagal).

- [ ] **Step 1: Uji otomatis, build admin, type-check dan lint website**

```bash
cd admin && npm test && npm run build ; cd .. && npx tsc --noEmit -p . && node node_modules/eslint/bin/eslint.js src ; echo "done $?"
```
Expected: `23 checks passed` (fondasi), lalu `22 checks passed` (`test-content.mjs`: 6 uji checklist + 16 uji API, dengan satu log `Error: forced failure` yang disengaja), build admin sukses, type-check dan lint website lolos (`done 0`). `tsconfig.json` root mengecualikan `admin` dan `shared`, dan `src/` tidak berubah di rencana ini, jadi dua perintah terakhir seharusnya sama hasilnya dengan sebelum Rencana 2. Kalau gagal di file `src/`, jangan memperbaikinya di rencana ini: laporkan ke pemilik.

- [ ] **Step 2: Jalankan dashboard di latar belakang**

```bash
cd admin && npm run dev
```
Jalankan dengan `run_in_background`. Expected: Vite siap di `http://localhost:5174`. Akun lokal `sajiwa` / `<password-lokal>` sudah ada dari Rencana 1; kalau belum: `cd admin && ADMIN_USERNAME=sajiwa ADMIN_NAME="Sajiwa Admin" ADMIN_PASSWORD=<password-lokal> npm run create-admin`.

Browser untuk Playwright: Chrome dengan `--remote-debugging-port=9222` (sudah disiapkan pemilik; kalau tool Playwright tidak tersambung, laporkan dan lewati Step 3–4, jangan menutup Chrome milik pemilik). Screenshot disimpan di `.playwright-mcp/` di root repo.

- [ ] **Step 3: Alur lengkap di desktop 1440 × 900**

`browser_resize` ke 1440 × 900, buka `http://localhost:5174`, login `sajiwa` / `<password-lokal>`. Cek dan catat:

1. **Sidebar**: Ringkasan; Konten › Events, Careers, Halaman Events, Media; Admin › Pengguna; Akun › Kelola akun. Ringkasan menampilkan empat tile (Acara tayang, Lowongan tayang, Foto di Media, Penyimpanan foto) dan kartu "Pengaturan halaman" dengan dua baris "Belum disimpan".
2. **Halaman Careers dulu** (lowongan butuh departemen yang tayang): Ringkasan › Halaman Careers. Checklist di panel kanan menampilkan banyak baris. Klik baris pertama: halaman menggulir ke field-nya dan field itu berkedip. Isi minimal yang dibutuhkan untuk uji: di tab Bahasa Indonesia dan English, semua field wajib (SEO, Hero, Visi & Misi dengan satu misi, satu nilai IDEAS huruf `I` dengan satu kompetensi `Integrity`, Benefit dengan satu poin, satu langkah proses, teks daftar lowongan, lamaran terbuka, satu departemen "Penjualan"/"Sales", email `careers@sajiwa.co.id`, pesan dan subjek yang memuat `{role}`). Upload `public/og.jpg` ke Foto hero dan Foto benefit (lewat "Pilih dari Media" untuk yang kedua), isi alt kedua bahasa. Tekan **Simpan draft** di SaveBar → toast "Draft tersimpan". Checklist menjadi "Siap di-publish". Tekan **Publish** → badge "Tayang". Screenshot `careers-settings-1440.png`.
3. **Acara baru**: Events › Acara baru. Isi judul ID "Diskusi Material Lokal" (alamat terisi `diskusi-material-lokal`), Simpan draft → URL menjadi `/events/<id>`. Panel Publikasi menunjukkan checklist (Ringkasan, Tentang acara, Poster, …). Tekan Publish → popup "Belum bisa di-publish" dengan daftar; "Tunjukkan" membawa ke field pertama. Isi teks EN dan ID, upload poster `public/og.jpg`, geser titik fokus dengan klik, isi alt poster kedua bahasa. Simpan draft, lalu **Publish** → toast "Acara sudah di-publish", badge "Tayang", alamat dikunci (ikon gembok). Ubah ringkasan → badge "Tayang · ada perubahan"; tekan "Publish perubahan". Screenshot `event-editor-1440.png`.
4. **Lowongan baru**: Careers › Lowongan baru. Isi nama posisi EN "Material Consultant" (alamat `material-consultant`), ID "Konsultan Material", pilih departemen Penjualan, centang kompetensi Integrity, isi ringkasan, tanggung jawab, kualifikasi kedua bahasa. Simpan draft, Publish → "Tayang". Buka Halaman Careers: tombol hapus departemen Penjualan nonaktif dengan tooltip "Masih dipakai lowongan: Konsultan Material".
5. **Turunkan dan Trash**: di daftar Careers, menu ⋯ lowongan → "Turunkan dari website" → konfirmasi berisi kalimat lowongan terisi → badge "Diturunkan". Di daftar Events, menu ⋯ acara → "Pindahkan ke Trash" (konfirmasi menyebut acara sedang tayang) → acara pindah ke tab Trash; dari sana "Pulihkan" → kembali sebagai "Diturunkan".
6. **Halaman Events**: menu Halaman Events, isi semua field wajib kedua bahasa dan foto hero, Simpan draft, Publish → "Tayang".
7. **Tinggalkan dengan perubahan**: di editor acara, ubah judul lalu klik menu Media → dialog "Ada perubahan yang belum disimpan" dengan tombol "Simpan draft" dan "Simpan & Publish" (acaranya sedang diturunkan; untuk acara yang tayang tombolnya "Simpan & Publish perubahan"); pilih "Tetap di sini", lalu "Buang perubahan" lewat klik menu lagi.
8. **Preview**: di editor lowongan tekan Preview → dialog "Pratinjau draft · link berlaku 1 jam" dengan iframe `http://localhost:3000/id/careers?preview=…#posisi-material-consultant` (website lokal mungkin tidak berjalan; isi iframe tidak dinilai di Rencana 2, cukup URL-nya).
9. **Ctrl+K**: ketik "material" → grup Acara (Diskusi Material Lokal) dan Lowongan (Konsultan Material); Enter membuka editornya.
10. **Ringkasan**: tile Acara tayang / Lowongan tayang dan baris pengaturan halaman berstatus "Tayang". Screenshot `overview-1440.png`.

- [ ] **Step 4: Ponsel 390 × 844**

`browser_resize` ke 390 × 844. Cek: daftar Events dan Careers tanpa scroll horizontal (baris memakai grid `.admin-content-row`), editor acara membuka panel lewat tombol "Publikasi" di atas, SaveBar Halaman Careers menempel di bawah dengan dua tombol penuh, Repeater dan kartu kompetensi tidak meluber. Screenshot `events-390.png` dan `careers-settings-390.png`. Periksa `document.documentElement.scrollWidth <= 390` dengan `browser_evaluate` di tiap halaman tersebut.

- [ ] **Step 5: Bereskan**

- Matikan proses `npm run dev` dari Step 2 (hanya proses yang dijalankan di tugas ini, lewat id-nya).
- Hapus folder `.playwright-mcp/` di root repo: `rm -rf .playwright-mcp`.
- Hapus file bantu: `rm -f /tmp/sj_edit.py /tmp/api-tests.mjs /tmp/fields_tail.tsx /tmp/readme_konten.md`.
- Data uji di D1 lokal (acara, lowongan, halaman, foto) boleh tetap ada; itu database lokal di `.wrangler/state`, tidak ikut git.

- [ ] **Step 6: Checkpoint akhir** — `git status --short`. Laporkan ke pemilik repo daftar file baru dan yang berubah, hasil `npm test`, build, type-check, lint, dan temuan cek browser. Perintah commit yang disarankan (pemilik yang menjalankan, setelah seluruh CMS selesai):

```bash
git add admin shared tsconfig.json eslint.config.mjs README.md docs/superpowers
git commit -m "CMS admin: events, careers and page settings with draft, publish, take down and trash"
```

---

## Self-review

- **Cakupan spec:** acara (Tugas 2, 5, 11), lowongan (Tugas 2, 5, 12), Pengaturan Halaman Careers dan Events (Tugas 2, 5, 13, 14), siklus Draft/Publish/Turunkan/Trash/Pulihkan/Hapus (Tugas 5, 7, 9), checklist EN/ID dengan lompat ke field (Tugas 2, 7, 9), kunci stabil departemen/kompetensi dan perlindungan "masih dipakai" (Tugas 2, 5, 13), referensi foto dan titik fokus (Tugas 2, 8), flag contoh (Tugas 2, 11, 12, 13), preview 1 jam (Tugas 4, 7), `meta.version` (Tugas 4–5), storage dan Ringkasan (Tugas 6, 15), sidebar dan Ctrl+K (Tugas 15), peran Editor (Tugas 3), README (Tugas 16), uji otomatis dan cek browser (Tugas 3, 17). Website membaca CMS dan seed ada di Rencana 3.
- **Nama yang dipakai lintas tugas:** `Issue.field/label/langs/text`, `KINDS[kind].api/route/noun/newLabel/site`, `PageRecord.saved/draft/published/dirty/updated_at/published_at`, `ListItem.poster/department/competencies/posted/starts_at/type/example`, `Storage.pages[].saved/live/dirty`, `Counts.changed`, props `PublishPanel` dan `PagePublishPanel`, props `Repeater` (`items, onChange, render, blank, add, title, field, locked, max`), `FramedPhotoField` (`field, label, hint, value, onChange, crop, slot`), `PhotoList` (`value, onChange, field`), `DateTimeField` (`label, value, onChange, dateOnly, defaultTime, optional, required, hint, field`), `SlugField` (`locked`, menggantikan `live`).

## Catatan setelah review (21 Des 2026)

Beda kode yang jadi dengan kode di rencana ini, hasil review:

- **A. Tanggal mustahil.** `shared/content.ts` punya `validDate` dan `validWibIso` (bulan 13, 30 Februari, jam 25 ditolak). `schemas.ts` memakainya untuk mulai/selesai acara, jam sesi, dan tanggal posting lowongan, dengan pesan Indonesia. Format saja (`WIB_ISO`, `DATE_ISO`) tidak cukup.
- **B. Foto yang sudah dihapus.** Publish (acara, lowongan, halaman) mengecek ke `MEDIA_DB` bahwa semua foto di draft masih ada (`worker/mediaRefs.ts`). Yang hilang muncul sebagai isu checklist ("Foto poster sudah dihapus dari Media, pilih lagi") dengan jalur field-nya, jadi bentuk 400 `incomplete` sama dengan checklist biasa.
- **C. Balapan cek lalu tulis.** Publish menulis persis draft yang tadi dicek (`published = ?1, dirty = (draft != ?1)`), jadi simpanan yang masuk di antaranya tetap draft dan tetap bertanda "ada perubahan". Publish, Turunkan, Trash, dan Hapus permanen (serta Publish halaman) memakai syarat state di `WHERE`. Kalau tidak ada baris yang berubah, jawabannya 409 `changed`. Versi bisa naik tanpa perubahan di batch yang sama: tidak berbahaya.
- **D. Kunci kosong.** Nama yang kalau di-slug jadi kosong tetap mendapat kunci `dept-<n>` / `comp-<n>` (unik) di `assignKeys`, dan checklist halaman Careers mewajibkan setiap kunci terisi. Draft yang belum pernah disimpan (kunci masih kosong) karena itu menampilkan isu "kunci belum ada (simpan halaman dulu)".
- **E. Baris versi.** `bumpVersion` memakai `INSERT ... ON CONFLICT(key) DO UPDATE`, jadi tetap jalan kalau baris `version` tidak ada.
- **F. Nama pembicara kosong.** Nama pembicara di dalam daftar (sesi maupun acara) harus berisi. Editor sudah membuang baris kosong sendiri, jadi ditolak saat simpan. Nama penyelenggara kosong tetap lewat saat simpan dan ditangkap checklist (editor menambah baris kosong dulu).
- **G. Tes tambahan.** Publish ulang acara yang diturunkan, alamat tetap terkunci setelah Trash lalu Pulihkan, serta Publish dan Preview tanpa sesi (401).

Untuk Plan 3: kolom daftar `title`, `starts_at`, dan `posted` di tabel `events` dan `roles` mengikuti **draft**, bukan salinan yang tayang. Website harus mengurutkan dan menyaring hanya dari JSON `published`, jangan pernah dari kolom-kolom itu.

### Uji di browser (Tugas 17, 21 Des 2026)

Alur penuh dijalankan di 1440×900 dan 390×844: Halaman Careers diisi dan di-publish; acara dibuat, di-publish, diubah lalu "Publish perubahan"; lowongan dibuat dan di-publish; departemen yang dipakai lowongan tidak bisa dihapus; Turunkan dari daftar; Trash lalu Pulihkan (kembali sebagai Diturunkan); Halaman Events di-publish; Preview memberi URL `/id/careers?preview=…#posisi-…`; Ctrl+K "material" menemukan acara dan lowongan; Ringkasan menghitung benar; tidak ada scroll ke samping di 7 halaman pada 390 px; lompat dari checklist di dialog Publikasi (HP) menutup dialog dan fokus ke isian.

Yang diperbaiki dari uji ini:

1. Link "← Events / Careers" di atas judul editor memakai `history.back()` / `location.assign()`, jadi saat ada perubahan yang muncul dialog bawaan browser, bukan dialog "Ada perubahan yang belum disimpan". Sekarang `Link` React Router: `navigate(-1)` kalau datang dari dalam admin, ke daftar kalau editor dibuka langsung.
2. Sesudah Pulihkan item terakhir di tab Trash (atau tab lain yang jadi kosong), daftar pindah ke "Semua" alih-alih menampilkan "Tidak ada yang cocok".
3. Badge status Trash memakai varian `outline` yang tidak dikenal gaya titik Kumo (peringatan di console); sekarang `error`.
4. Tombol "Simpan draft" di panel terlipat dua baris; ikon dibuang dan `whitespace-nowrap`.
5. Tile Ringkasan dengan keterangan dua baris membuat judul tile lain turun; tile sekarang rata atas.
