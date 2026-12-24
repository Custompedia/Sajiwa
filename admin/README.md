# SAJIWA CMS (admin.sajiwa.co.id)

Dashboard untuk mengelola konten website SAJIWA. Kerangkanya diadaptasi dari admin Kadanglabo.
Konten disimpan di Cloudflare **D1**, foto di **R2**. Rencana dan desain: `docs/superpowers/specs/2026-12-21-admin-cms-design.md`.

## Arsitektur

| Bagian | Isi |
| --- | --- |
| Worker `sajiwa-admin` (folder ini) | Dashboard (React + Kumo UI) + API `/api/*` (login, pengguna, foto dan PDF, brand, material, acara, proyek, lowongan, pengaturan halaman, preview) + `/media/*` |
| Worker `sajiwa-web` (root repo) | Website; membaca konten tayang dan `/media/*` (hanya membaca) |
| D1 `sajiwa-auth` | Akun dan sesi login (tidak pernah dibaca website) |
| D1 `sajiwa-content` | Brand, material, dan urutannya; acara, proyek dan urutannya per brand, lowongan, pengaturan halaman (draft + versi tayang) |
| D1 `sajiwa-media` | Data foto (ukuran, warna, ukuran tersedia) dan file PDF |
| R2 `sajiwa-media` | Foto WebP 640 / 960 / 1280 / 1920 (`media/{id}-{lebar}.webp`) dan e-katalog PDF (`media/{id}.pdf`) |
| R2 `sajiwa-originals` | File asli upload (privat) |

## Menjalankan di laptop

```sh
cd admin
npm install
npm run db:migrate:local      # sekali: buat tabel di D1 lokal (../.wrangler/state, dipakai bersama website)
npm run create-admin          # sekali: buat akun Admin pertama (username, nama, password ditanyakan)
npm run seed                  # sekali: isi konten dengan yang sekarang tampil di website (lihat Data awal)
npm run dev                   # dashboard di http://localhost:5174
```

Tidak ada akun bawaan dan tidak ada password di repo. Akun berikutnya dibuat dari menu **Pengguna**.

## Data awal

`npm run seed` memindahkan konten bawaan website (`src/lib/events.ts`, `src/lib/careers.ts`, `src/lib/projects.ts`,
`src/lib/brands.ts`, `src/lib/products.ts`, `src/lib/contact.ts`, kamus, serta foto dan PDF-nya di `public/`) ke CMS dalam
keadaan tayang: 5 brand, 34 material, 6 acara, 5 lowongan, 20 proyek, urutannya, ketujuh pengaturan halaman (termasuk
Kontak & Footer), 345 foto, dan 6 PDF (beberapa menit). Perlu `npm install` di root repo dulu (pengolah fotonya
dari sana).

| Perintah | Yang dilakukan |
| --- | --- |
| `npm run seed` | Mengisi database dan bucket lokal |
| `npm run seed -- --only=pages` | Menambah Halaman Beranda, Halaman Tentang, dan Kontak & Footer beserta fotonya ke database yang sudah berisi. Yang lain tidak disentuh. Menolak kalau salah satunya sudah ada. Bisa digabung dengan `--remote` atau `--dry-run` |
| `npm run seed -- --only=materials` | Menambah brand, material, urutannya, Halaman Brand & Material, serta foto dan e-katalognya ke database yang sudah berisi. Yang lain tidak disentuh. Menolak kalau sudah ada brand atau material. Bisa digabung dengan `--remote` atau `--dry-run` |
| `npm run seed -- --only=projects` | Sama, untuk proyek: menambah proyek, urutannya, dan Halaman Proyek ke database yang sudah berisi. Acara, lowongan, halaman lain, dan foto yang ada tidak disentuh. Menolak kalau sudah ada proyek. Bisa digabung dengan `--remote` atau `--dry-run` |
| `npm run seed -- --dry-run` | Hanya memeriksa konten dan menghitung isi database; tidak menulis apa pun |
| `npm run seed -- --reset` | **Menghapus** semua konten dan foto lokal, lalu mengisi ulang. Akun tidak disentuh. Hanya lokal |
| `npm run seed -- --remote` | Mengisi database dan bucket di Cloudflare (setelah `npx wrangler login` dan `npm run db:migrate:remote`) |

Tanpa `--only`, skrip menolak jalan kalau konten, foto, atau PDF sudah ada isinya, dan tidak menulis apa pun kalau ada
dokumen yang tidak lolos pemeriksaan Publish.

## Aturan login

- Masuk dengan username dan password; tidak ada pendaftaran, semua akun dibuat admin.
- **5 kali salah password → akun terkunci.** Admin membuka kunci atau mereset password dari menu ⋯ di halaman
  Pengguna. Reset password juga mengeluarkan akun itu dari semua perangkat.
- Peran **Admin**: konten + kelola pengguna. **Editor**: konten saja. Admin aktif terakhir tidak bisa diturunkan atau dihapus.
- Password minimal 8 karakter, disimpan sebagai hash PBKDF2-SHA256; sesi berlaku 14 hari (cookie HttpOnly, Secure, SameSite=Strict).

## Konten

| Menu | Isi |
| --- | --- |
| **Material** (`/materials`) | Material di showroom: nama, alamat (dipakai stiker NFC dan QR), brand, kelompok, deskripsi, cerita lengkap, spesifikasi, foto dengan titik fokus. **Atur urutan** mengatur urutan dan nomornya |
| **Brand** (`/brands`) | Brand: nama, alamat, kelompok, kategori, penjelasan, asal, seri, foto, logo, contoh material, e-katalog PDF (paling besar 25 MB). **Atur urutan** berlaku di Brand & Material, Beranda, dan Proyek |
| **Events** (`/events`) | Acara: judul, alamat, jenis, waktu WIB (atau tanggal saja), tempat, teks, poster 4:5 dengan titik fokus, dokumentasi, sesi dan pembicara, penyelenggara, pendaftaran |
| **Proyek** (`/projects`) | Proyek: nama, alamat, brand (yang pertama memimpin), pekerjaan, deskripsi, lokasi, kapasitas, spesifikasi, material dari katalog, foto dengan titik fokus dan sampul per brand, video (hanya proyek yang sudah punya), Tampil di Beranda. **Atur urutan** mengatur urutan per brand |
| **Careers** (`/careers`) | Lowongan: posisi, departemen, tipe dan pengaturan kerja, lokasi, tanggal posting, kompetensi utama, ringkasan, tanggung jawab, kualifikasi |
| **Halaman Beranda** (`/home/settings`) | SEO, perkenalan, teks peta dan nama tempat, nilai brand, tur showroom |
| **Halaman Tentang** (`/about/settings`) | Semua teks dan foto halaman Tentang |
| **Halaman Brand & Material** (`/materials/settings`) | SEO, pembuka, penutup, kelompok material, teks spesifikasi kosong, pesan WhatsApp, bagian brand di Beranda |
| **Halaman Events** (`/events/settings`) | SEO, hero, papan acara, dokumentasi, ajakan follow, bagian acara di Beranda |
| **Halaman Proyek** (`/projects/settings`) | SEO, hero, pembuka, kalimat dan foto karya lain per brand, bagian proyek di Beranda |
| **Halaman Careers** (`/careers/settings`) | SEO, hero, visi & misi, nilai IDEAS dan kompetensinya, benefit, proses rekrutmen, teks daftar lowongan, lamaran terbuka, departemen, cara melamar |
| **Kontak & Footer** (`/site/settings`) | Nomor WhatsApp dan telepon, Instagram, link Maps, alamat, tombol dan pesan WhatsApp umum, nama menu, footer. Berlaku di semua halaman |

- **Draft → Publish → Turunkan → Trash.** Simpan draft tidak mengubah website. Publish menyalin draft ke versi tayang;
  mengedit konten yang tayang membuat status "Tayang · ada perubahan" sampai di-publish lagi. Turunkan menyembunyikan dari
  website tanpa menghapus (lowongan yang sudah terisi cukup diturunkan). Trash bisa dipulihkan; hapus permanen hanya dari Trash.
- **Dua bahasa wajib.** Publish ditolak selama ada teks wajib yang kosong di Bahasa Indonesia atau English. Panel Publikasi
  menampilkan daftarnya; klik satu baris untuk langsung ke field-nya (tab bahasa ikut pindah).
- **Alamat terkunci** setelah pertama kali di-publish, supaya link yang sudah dibagikan tidak rusak.
- **Departemen dan kompetensi** diatur di Halaman Careers dan harus sudah di-publish sebelum dipakai lowongan yang di-publish.
  Yang masih dipakai lowongan (di luar Trash) tidak bisa dihapus.
- **Urutan proyek** langsung berlaku di website saat disimpan, tanpa Publish. Proyek baru tampil di belakang brandnya
  sampai diurutkan.
- **Foto proyek**: teks alternatif wajib hanya untuk sampul; foto lain yang kosong tampil sebagai "Foto 3, nama proyek".
- **Brand** yang masih dipakai material atau proyek yang tayang tidak bisa diturunkan atau dipindah ke Trash. Material dan proyek
  hanya bisa di-publish kalau brandnya tayang.
- **Kelompok material** diatur di Halaman Brand & Material dan harus sudah di-publish sebelum dipakai. Yang masih dipakai
  brand atau material (di luar Trash) tidak bisa dihapus.
- **Urutan brand dan material** langsung berlaku saat disimpan, tanpa Publish.
- **Logo**: PNG transparan atau logo di latar polos (latarnya dihapus di browser); website menampilkannya dalam satu warna.
- **Jumlah yang tetap**: enam tempat di peta, empat kata, enam mitra, dan tujuh foto gedung di Halaman Tentang bagian dari tata
  letak, jadi hanya isinya yang bisa diganti. Nilai brand paling banyak 5, ruangan tur paling banyak 9.
- **Nomor WhatsApp** ditulis bebas (`0811-…` atau `+62 811-…`); link-nya dibuat otomatis. Lamaran kerja memakai nomor di Halaman
  Careers, atau nomor ini kalau di sana kosong.
- **Narasi audio** material belum bisa diunggah; tombol dengarkan membacakan teksnya.
- **Preview** membuat link pratinjau draft yang berlaku 1 jam.
- Setiap Publish, Turunkan, dan Trash dari konten yang tayang mengganti `meta.version`, tanda bagi website untuk memuat ulang konten.

## Foto dan PDF

Foto diperkecil di browser sebelum diunggah (WebP 640/960/1280/1920 + file asli), jadi tidak perlu Cloudflare Images.
Foto yang masih dipakai (termasuk oleh konten di Trash) tidak bisa dihapus. Foto dan PDF yang 7 hari tidak dipakai dihapus otomatis
tiap Senin.

## Di Cloudflare

Akun yang sama dengan `sajiwa-web`. Dashboard: `https://sajiwa-admin.hello-aaf.workers.dev` (nanti `admin.sajiwa.co.id`).
ID database ada di `wrangler.jsonc` folder ini dan di root repo; keduanya harus sama. `preview_database_id` hanya untuk
database lokal.

| Perlu | Perintah (di folder `admin/`, setelah `npx wrangler login`) |
| --- | --- |
| Tabel baru atau berubah (`migrations/`) | `npm run db:migrate:remote`, **sebelum** push kode yang memakainya |
| Akun Admin tanpa lewat dashboard | `npm run create-admin -- --remote` |
| Deploy dari komputer | `npm run deploy` |

Deploy otomatis (Workers Builds, dasbor > Workers & Pages > `sajiwa-admin` > Settings > Build):

| Setelan | Nilai |
| --- | --- |
| Git repository | `Custompedia/Sajiwa`, branch produksi `main` |
| Root directory | `admin` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Build watch paths | Include `admin/*`, `shared/*` |

Di `sajiwa-web`, isi Build watch paths > Exclude dengan `admin/*` supaya perubahan admin saja tidak membangun ulang website.

Website yang dibuka dari dashboard (tautan dan Preview) adalah `PUBLIC_SITE` di `src/layout/Shell.tsx`. Ganti ke
`https://sajiwa.co.id` setelah domain itu memakai website ini.

## Pemeriksaan

```sh
cd admin
npm test          # Worker asli di SQLite memori + bucket memori; tidak menyentuh .wrangler atau production
npm run build     # type-check + build dashboard
```
