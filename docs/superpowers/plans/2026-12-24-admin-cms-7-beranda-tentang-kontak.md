# Admin CMS cicilan 4: Beranda, Tentang, Kontak & Footer

Disetujui pemilik 2026-12-24 (langkah online ditanyakan lagi setelah lolos pengecekan lokal). Pemilik yang commit dan push; tidak ada agen yang menjalankan git add/commit/push.

**Tujuan:** teks dan foto Beranda dan Tentang, serta nomor, alamat, nama menu, dan footer di semua halaman, diatur dari admin. Tampilan dan alamat halaman tidak berubah.

## Keputusan

- Tiga dokumen baru di tabel `pages`: `home`, `about`, `site`. Tidak perlu migrasi.
- Tetap di kode: video hero, peta 3D dan letak pinnya, bentuk potongan foto, animasi, dan teks antarmuka kecil di kamus.
- Jumlah yang menjadi bagian tata letak dikunci: 6 tempat di peta, 4 kata, 6 mitra, 7 foto gedung. Website memakai daftar bawaan kalau jumlahnya tidak cocok.
- Foto perkenalan di Beranda dipotong di dalam SVG: tanpa titik fokus dan tanpa teks alternatif. Alt foto tur boleh kosong (website memakai nama ruangannya).
- Nomor WhatsApp ditulis bebas dan tampil begitu di footer; link dan data Google dibuat dari angkanya. `NEXT_PUBLIC_WHATSAPP_NUMBER` dihapus.
- Beranda dan Tentang dibuat setiap kali dibuka, seperti halaman CMS lain, jadi bagian brand, proyek, dan acara di Beranda tidak lagi menyusul.
- Preview `home` dan `site` membuka Beranda. Menu admin mendapat kelompok "Halaman" berisi semua pengaturan halaman.

## Bentuk data (`shared/content.ts`)

- `HomePage`: meta, hero, intro (3 layar, 4 foto), around (teks peta, `places` 6 nama), values (teks, daftar, 2 foto), walkthrough (judul, `stops`).
- `AboutPage`: meta, hero, intro (name, letter, mark), story, purpose, audience, building, closing.
- `SiteSettings`: contact (whatsapp, instagram, maps, street, city, region), nav, footer, booking.

## Langkah

1. `shared/`: tipe, isian kosong, daftar periksa.
2. Website: `Snapshot` + homePage, aboutPage, site; `FORMAT` 4; `contactOf`; `PageShell`, Beranda, Tentang, dan semua link kontak.
3. Worker: skema, preview, pemakaian foto, ringkasan.
4. Admin: `PageSettings` dan tiga halaman pengaturan, menu, pencarian, ringkasan, Media.
5. Pengisian `npm run seed -- --only=pages`.
6. Tes; bandingkan semua halaman EN/ID dengan versi yang tayang, juga gambar layarnya; coba admin di browser.
7. README.
8. Online: pengisian, deploy admin, lalu pemilik push. Urutannya wajib begitu.
