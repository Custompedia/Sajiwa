# Admin CMS Sajiwa — cicilan 1: fondasi, Events, Careers

Tanggal: 21 Des 2026. Status: disetujui, menunggu rencana implementasi.

## Tujuan

Konten Sajiwa yang sering berubah, yaitu acara (Events) dan lowongan (Careers) beserta teks kedua halamannya, bisa diatur
dari dashboard admin. Publish langsung tampil di website tanpa build ulang.

Kerangka, UI, dan aturan diambil dari admin Kadanglabo (`D:\Project\Custompedia\Kadanglabo\admin`). CMS dikerjakan
bertahap. Cicilan berikutnya (di luar dokumen ini): Projects, Brands & katalog, Produk showroom, Pengaturan situs, dan
teks halaman lain.

## Keputusan

| Hal | Keputusan |
|---|---|
| Arsitektur | Admin sebagai Worker terpisah seperti Kadanglabo (bukan `/admin` di Next.js, bukan CMS pihak ketiga) |
| Akun Cloudflare | Akun yang sama dengan `sajiwa-web` |
| Cakupan Careers | Semua lapis: lowongan, cara melamar, benefit, dan teks semua section |
| Cakupan Events | Acara dan teks halaman Events, termasuk judul dan deskripsi bagian acara di Beranda |
| Konten contoh | Semua dipindah ke CMS dan tetap tayang dengan tanda "Contoh" per item |

## Struktur

```
admin/    Worker sajiwa-admin: dashboard (React + Vite + Kumo UI) + API (Hono)
shared/   tipe konten, validasi, pembaca konten tayang; dipakai admin dan website
src/      website Next.js, ditambah pembaca CMS
```

Satu repo, dua Worker. Admin di-deploy oleh Workers Build kedua (root `admin`, watch paths `admin/*` dan `shared/*`).
Website mengecualikan `admin/*` dari watch paths-nya.

### Sumber daya Cloudflare (akun `sajiwa-web`)

| Sumber daya | Isi | Dipakai oleh |
|---|---|---|
| D1 `sajiwa-auth` | akun dan sesi login | admin |
| D1 `sajiwa-content` | events, roles, pages (draft + tayang), meta versi, previews | admin (tulis), website (baca) |
| D1 `sajiwa-media` | data foto: ukuran, warna utama, ukuran tersedia | admin (tulis), website (baca) |
| R2 `sajiwa-media` | foto WebP 640/960/1280/1920 (`media/{id}-{lebar}.webp`) | admin (tulis), website (baca lewat `/media/*`) |
| R2 `sajiwa-originals` | file asli upload | admin (privat) |

Alamat admin: `admin.sajiwa.co.id` setelah zona `sajiwa.co.id` ada di Cloudflare. Sebelum itu, `*.workers.dev`.

Dev lokal: website (`npm run dev`, port 3000) dan admin (`npm run dev` di `admin/`) memakai database dan bucket lokal yang
sama (satu folder state Wrangler), jadi Publish di admin lokal langsung terlihat di website lokal.

### Menu admin

- **Ringkasan**: jumlah draft, tayang, dan perubahan yang belum dipublish per modul.
- **Events**: daftar acara dan editor acara.
- **Careers**: daftar lowongan, editor lowongan, dan Pengaturan Halaman Careers.
- **Halaman Events**: Pengaturan Halaman Events.
- **Media**, **Pengguna** (khusus Admin), **Profil**: diadaptasi dari Kadanglabo.

Yang tidak diambil dari Kadanglabo: ArticleFlow, Monitoring, Lokasi, Our Work, banner, dan pengalihan slug. Slug acara dan
lowongan hanya bisa diubah sebelum publish pertama, jadi link yang sudah dibagikan tidak pernah rusak.

## Data

### Pembagian teks

- **Teks editorial masuk CMS**: meta SEO, kicker, judul, paragraf pembuka, dan isi section.
- **Label antarmuka tetap di kamus** (`src/i18n/dictionaries`), misalnya tombol, nama status registrasi, label filter,
  "Diselenggarakan oleh", label saluran lamaran, label tipe kerja dan pengaturan kerja.
- Semua teks editorial diisi **EN dan ID**. Publish ditolak jika ada teks wajib yang kosong di salah satu bahasa.

### Acara (`events`, satu baris per acara)

| Kelompok | Field |
|---|---|
| Dasar | slug, jenis (`talk`, `workshop`, `exhibition`, `tour`), tanda Contoh |
| Waktu | mulai, selesai (opsional), hanya tanggal; zona waktu selalu `Asia/Jakarta` |
| Tempat | nama, alamat, kota, link Maps; default tempat SAJIWA |
| Teks (EN/ID) | judul, ringkasan, paragraf "Tentang acara", sub-bagian (judul + paragraf dan/atau daftar) |
| Visual | poster 4:5 + titik fokus + alt (EN/ID); galeri + alt per foto (EN/ID) |
| Pengisi | sesi (nama, mulai, selesai, format `offline`/`online`/`hybrid`, pembicara) atau daftar pembicara; host (nama, Instagram, web) |
| Registrasi | status (`soon`, `open`, `full`, `closed`), link Luma, link pendaftaran lain |

Bentuknya mengikuti `EventEntry` dan `EventCopy` di `src/lib/events.ts`, dengan teks per bahasa disimpan di record, bukan di kamus.

### Lowongan (`roles`, satu baris per lowongan)

- Dasar: slug, departemen, tipe kerja (`fullTime`, `partTime`, `internship`), pengaturan kerja (`onsite`, `field`,
  `hybrid`), lokasi (default "BSB City, Semarang"), tanggal posting, tanda Contoh.
- Kompetensi utama: dipilih dari kompetensi yang didefinisikan di nilai IDEAS (Pengaturan Halaman Careers).
- Teks (EN/ID): judul, ringkasan, tugas, kualifikasi.
- Lowongan yang sudah terisi diturunkan, tidak dihapus.

### Pengaturan Halaman Careers (satu dokumen di `pages`, kunci `careers`)

- Meta SEO, hero (teks + foto + titik fokus), Visi & Misi (visi, makna, teks, misi, catatan misi tim), nilai IDEAS
  (huruf, nama, nama dalam bahasa lain, perilaku, kompetensi + definisi), benefit (foto, poin, catatan, tanda Contoh),
  proses rekrutmen (langkah), teks section lowongan, lamaran terbuka.
- Departemen: daftar yang bisa ditambah (kunci + label EN/ID). Departemen yang masih dipakai lowongan tidak bisa dihapus.
- Cara melamar: saluran aktif dan urutannya (WhatsApp, email, Google Form); nomor WhatsApp khusus Careers (kosong =
  nomor situs); email lamaran; link Google Form; template pesan WA dan subjek email (EN/ID, dengan `{role}`).

### Pengaturan Halaman Events (satu dokumen di `pages`, kunci `events`)

Meta SEO, hero (teks + foto), judul section papan acara, dokumentasi, ajakan follow, serta judul dan deskripsi bagian
acara di Beranda.

### Tabel

`events` dan `roles` mengikuti pola tabel `projects`/`articles` Kadanglabo: `slug`, `state` (`draft`, `published`,
`taken_down`, `trashed`), `draft` (JSON), `published` (JSON, null sebelum publish pertama), `dirty`, pencatat pembuat dan
pengubah, waktu. `pages` menyimpan `key`, `draft`, `published`, dan `dirty`. `meta.version` berganti setiap Publish atau
Turunkan. `previews` menyimpan draft untuk link preview yang berlaku 1 jam.

## Alur konten

```
Draft ──Publish──► Tayang ──Turunkan──► Diturunkan ──Publish──► Tayang
  └──────── Pindahkan ke Trash ──► Trash ──► Pulihkan / Hapus permanen
```

- Berlaku untuk acara dan lowongan. Pengaturan halaman hanya punya Simpan dan Publish.
- **Simpan** menyimpan draft. Mengubah konten tayang tidak mengubah website sampai **Publish perubahan**.
- Panel kanan menampilkan checklist field yang masih kosong. Setiap item membawa ke field-nya.
- **Preview** membuka draft di website dengan penanda "Pratinjau draft" dan `noindex`: halaman acara untuk acara, halaman
  Careers dengan lowongan itu terbuka untuk lowongan, dan halaman terkait untuk pengaturan halaman.
- Foto yang masih dipakai konten (termasuk yang ada di Trash) tidak bisa dihapus dari Media.

## Website membaca CMS

- Modul server-only di `src/lib/` membaca D1 lewat binding Cloudflare (`getCloudflareContext`). Isinya `meta.version`,
  lalu satu salinan JSON semua konten tayang yang disimpan di Cache API Cloudflare dengan kunci versi. Kunjungan biasa
  hanya membaca satu nilai kecil dari database.
- `/[lang]/events`, `/[lang]/events/[slug]`, `/[lang]/careers`, dan bagian acara di Beranda membaca CMS saat halaman
  dibuka. Bagian ini ada di dalam `<Suspense>` (Cache Components Next 16) dan dirender di server, jadi isinya ada di HTML.
  Halaman lain tetap statis.
- Acara baru langsung punya halaman tanpa build ulang. `sitemap.xml` membaca acara dari CMS; acara bertanda Contoh tidak
  dimasukkan dan halamannya `noindex`, sama seperti sekarang.
- `worker.mjs` menyajikan `/media/*` dari R2 dengan cache permanen. Setiap upload mendapat id baru.
- Komponen gambar mendukung foto CMS (ukuran dari `sajiwa-media`) di samping gambar statis yang ada sekarang.

### Kalau ada masalah

- **Database tidak terbaca** (gangguan, binding tidak ada, dev lokal tanpa database): website memakai data bawaan
  (`src/lib/events.ts`, `src/lib/careers.ts`, dan kamus) dan mencatat kejadiannya di log Worker. Halaman tidak pernah
  kosong atau error.
- **Publish gagal di tengah jalan**: semua perubahan dalam satu batch D1 dibatalkan.

## Data awal

Skrip seed (`admin/scripts/seed.mjs`, `--remote` untuk Cloudflare) memindahkan isi yang sekarang tayang:

- 6 acara (2 asli, 4 bertanda Contoh) beserta poster dan galerinya.
- 5 lowongan bertanda Contoh.
- Pengaturan Halaman Careers dan Events dari kamus, termasuk foto hero dan foto benefit.

Setelah seed, website terlihat sama persis dengan sebelum CMS dipasang.

## Akun dan keamanan

- Login dengan username dan password; tidak ada pendaftaran.
- Peran **Admin** (konten + pengguna) dan **Editor** (konten).
- 5 kali salah password mengunci akun. Admin membuka kunci atau mereset password; reset mengakhiri semua sesi akun itu.
- Hash PBKDF2-SHA256. Sesi 14 hari, cookie HttpOnly, Secure, SameSite=Strict.
- Akun Admin pertama dibuat dengan skrip yang menanyakan username dan password di laptop. Tidak ada password bawaan di repo
  (berbeda dari Kadanglabo).

## Pengujian

- Uji otomatis dengan database dan bucket sementara di memori (tidak menyentuh `.wrangler` lokal maupun production):
  - alur Draft → Publish → Turunkan → Trash → Pulihkan/Hapus;
  - rollback publish yang gagal;
  - checklist EN/ID;
  - kunci akun setelah 5 kali salah;
  - perlindungan foto yang masih dipakai;
  - fallback website saat database tidak terbaca.
- `tsc`, ESLint, `next build`, dan build admin.
- Cek di browser, desktop dan ponsel:
  - admin: login, membuat acara dan lowongan, upload poster, Publish;
  - website: perubahan muncul di Events, detail acara, Careers, dan Beranda tanpa build ulang;
  - setelah seed, tampilan website sama dengan sebelumnya.

## Urutan pengerjaan

1. Fondasi admin: login, pengguna, profil, sidebar, Media, migrasi D1, dev lokal.
2. Tipe konten dan validasi bersama (`shared/`).
3. Modul Events, Lowongan, Pengaturan Halaman Careers, Pengaturan Halaman Events.
4. Website membaca CMS: Events, detail acara, Careers, Beranda, `/media`, preview, sitemap, dengan fallback.
5. Skrip seed dan skrip akun Admin pertama, lalu pengujian lengkap di laptop.
6. Pemasangan di Cloudflare bersama pemilik akun.

## Bagian yang dikerjakan pemilik akun (langkah 6)

- `npx wrangler login` dengan akun `sajiwa-web`. Setelah itu database dan bucket dibuat, migrasi dan seed dijalankan, dan
  admin di-deploy.
- Menghubungkan Workers Build untuk `sajiwa-admin` (root `admin`, watch paths) dan menambahkan pengecualian `admin/*` di
  watch paths website.
- Custom domain `admin.sajiwa.co.id` setelah zona domainnya ada di Cloudflare.
- Commit dan push dilakukan sendiri oleh pemilik repo.
