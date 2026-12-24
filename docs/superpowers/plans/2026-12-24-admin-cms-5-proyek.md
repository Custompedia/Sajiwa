# Admin CMS cicilan 2: Proyek

Disetujui pemilik 2026-12-24. Pemilik yang commit dan push; tidak ada agen yang menjalankan git add/commit/push. Cloudflare baru disentuh setelah pemilik mencoba di lokal.

**Tujuan:** 20 proyek, urutannya per brand, halaman Proyek, dan bagian Proyek di Beranda diatur dari admin. Tampilan dan alamat website tidak berubah.

## Keputusan

- Empat video yang ada tetap dipakai dan bisa dimatikan per proyek; mengunggah video baru tidak termasuk.
- Teks alternatif wajib hanya untuk sampul (foto pertama). Foto lain yang kosong tampil sebagai "Foto 3, Sun Seeker House" sesuai bahasa.
- Lima brand dan daftar material tetap di kode (`shared/catalogue.ts`); admin memilih dari daftar itu. Tes memastikan daftar itu sama dengan `src/lib/products.ts` dan kamus.

## Bentuk data (`shared/content.ts`)

- `ProjectContent`: slug, brands (key, yang pertama memimpin), title, scope, text, spec (boleh kosong), place, capacity (0 = tidak ada), products, photos (`FramedPhoto[]`, pertama = sampul), covers (`{ brand: id foto }`), featured, video, videoBeside (id foto, '' = otomatis).
- `ProjectsPage`: meta, hero (dengan foto), opening, moreLabel, brands (`{ [brand]: { line, more: Photo[] } }`), home (title, stat, cta, itemCta).
- Urutan: tabel `project_order (brand, ids)`, satu baris per brand, berisi id baris proyek. Langsung berlaku saat disimpan (menaikkan `meta.version`). Proyek yang belum ada di daftar tampil di belakang. Urutan keseluruhan (Beranda, sitemap) = bab brand berurutan tanpa pengulangan.

## Langkah

1. `shared/`: tipe, daftar, urutan, `projectIssues`, `projectsPageIssues`, `PreviewRecord.kind` + `project`.
2. Migrasi `0002_projects.sql`: tabel `projects` dan `project_order`; `pages` dan `previews` dibangun ulang dengan CHECK yang lebih lebar, isinya dipertahankan.
3. Worker: `contentRoutes('project')`, `GET/PUT /projects/order`, `pages/projects`, pemakaian foto (grup Proyek), ringkasan, preview. Pemeriksaan foto dipecah per 90 id (batas D1 100).
4. Website: `Snapshot` + projects, projectOrder, projectsPage; `FORMAT` 2; builtin dari `src/lib/projects.ts` + kamus; halaman daftar, detail (tanpa `generateStaticParams`), Beranda (dalam `<Suspense>`), sitemap, proxy (503 saat database tidak menjawab).
5. Admin: menu Proyek, daftar, editor, dialog urutan, Halaman Proyek, ringkasan, pencarian, Media.
6. Pengisian: `npm run seed -- --only=projects` menambah proyek dan halamannya ke database yang sudah berisi; menolak kalau proyek sudah ada; tidak menyentuh acara, lowongan, halaman lain, dan fotonya.
7. Tes keempat berkas; bandingkan teks semua halaman EN/ID dengan versi yang tayang; coba admin di browser.
8. README dan `admin/README.md`.
9. Setelah pemilik mencoba: migrasi dan pengisian di Cloudflare, deploy admin, lalu pemilik push. Urutannya wajib begitu: website baru membaca tabel `projects`, jadi tabel dan isinya harus sudah ada.
