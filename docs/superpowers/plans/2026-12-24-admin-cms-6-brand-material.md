# Admin CMS cicilan 3: Brand & Material

Disetujui pemilik 2026-12-24, termasuk langkah online setelah lolos pengecekan lokal. Pemilik yang commit dan push; tidak ada agen yang menjalankan git add/commit/push.

**Tujuan:** 34 material, 5 brand, urutannya, dan pengaturan halaman Brand & Material (termasuk bagian brand di Beranda) diatur dari admin. Tampilan dan alamat halaman tidak berubah.

## Keputusan

- Brand dan material bisa ditambah. Daftar tetap `BRANDS` dan `MATERIALS` di `shared/catalogue.ts` hilang: proyek memilih dari brand dan material yang tayang di CMS.
- Alamat (slug) dikunci sejak Publish pertama: dipakai di stiker NFC dan QR.
- Brand yang masih dipakai material atau proyek yang tayang tidak bisa diturunkan atau dibuang. Material boleh diturunkan: proyek lalu tidak menyebutnya.
- Kelompok material (Batu & Granit, Kayu, ...) ada di pengaturan halaman, seperti departemen di Careers: kuncinya tetap, yang masih dipakai tidak bisa dihapus.
- E-katalog PDF diunggah ke R2 `sajiwa-media` sebagai `media/<id>.pdf`, paling besar 25 MB, dicatat di tabel `files` (sajiwa-media). Yang tidak dipakai seminggu dibersihkan, seperti foto.
- Logo disimpan sebagai gambar transparan satu warna. Logo berlatar polos dibuat transparan di browser saat diunggah.
- Kalimat pembuka brand di Halaman Proyek boleh kosong: website memakai kalimat pertama penjelasan brand.
- Unggah narasi suara tidak termasuk; tombol "Dengarkan ceritanya" tetap membacakan teks.

## Bentuk data (`shared/content.ts`)

- `MaterialContent`: slug, brand ('' = tanpa brand), group, title, text, story (paragraf), specs {finish, size, variants, technical}, photos (`FramedPhoto[]`, pertama = sampul).
- `BrandContent`: slug, name, group, category, origin, about, collections, more, logo, photo, swatches (`Photo[]`, alt = nama), catalogues `{ file, name, label }[]`.
- `MaterialsPage`: meta, title, text, closing, groups, onRequest, messages {catalogue, product, sample, visit, brand, brandCatalogue}, home.
- Urutan: tabel `catalogue_order (kind, ids)`, satu baris untuk material dan satu untuk brand. Langsung berlaku saat disimpan.

## Langkah

1. `shared/`: tipe, daftar periksa, preview, PDF di `serveMedia`.
2. Migrasi content `0003` (brands, materials, catalogue_order; CHECK pada pages.key dan previews.kind dilepas) dan media `0002` (files).
3. Worker: brand, material, urutan, unggah PDF, perlindungan brand dan kelompok yang dipakai, ringkasan, pembersihan.
4. Website: `Snapshot` + brands, materials, materialsPage; `FORMAT` 3; halaman Brand & Material, brand, material, moodboard, Beranda, Proyek, sitemap, proxy.
5. Admin: menu Material dan Brand, daftar, editor, urutan, Halaman Brand & Material, ringkasan, pencarian, Media.
6. Pengisian `npm run seed -- --only=materials`.
7. Tes; bandingkan semua halaman EN/ID dengan versi yang tayang; coba admin di browser.
8. README.
9. Online: migrasi, pengisian, deploy admin, lalu pemilik push. Urutannya wajib begitu.
