# SAJIWA Website

Website SAJIWA (showroom material, BSB City Semarang). Next.js 16 (App Router, Turbopack), React 19, Tailwind v4, GSAP + Lenis untuk animasi dan scroll, three.js (react-three-fiber) untuk peta lokasi 3D. Dua bahasa: `/en` dan `/id`.

> Versi Next.js di proyek ini punya perubahan dari versi lama. Baca `AGENTS.md` dan dokumentasi di `node_modules/next/dist/docs/` sebelum mengubah kode.

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan (`http://localhost:3000`) |
| `npm run build` | Build produksi Next.js ke `.next` |
| `npm run start` | Menjalankan hasil build produksi |
| `npm run lint` | ESLint |
| `npm run images` | Membuat varian foto responsif (lihat di bawah) |
| `npm run cf:build` | Build untuk Cloudflare (OpenNext) ke `.open-next` |
| `npm run cf:preview` | Build lalu jalankan di runtime Workers lokal |
| `npm run cf:deploy` | Build lalu deploy ke Cloudflare (perlu `npx wrangler login` dulu) |

Untuk melihat build produksi tanpa mengganggu `npm run dev`, pakai folder keluaran terpisah:

```bash
NEXT_DIST_DIR=.next-prod npx next build && NEXT_DIST_DIR=.next-prod npx next start -p 3200
```

## Struktur

- `src/app/[lang]/` : halaman (home, about, brands, materials, projects, showroom, events).
- `src/i18n/dictionaries/{en,id}.json` : semua teks. Kedua file harus punya kunci yang sama.

## Halaman material (NFC / QR)

Setiap produk yang dipajang punya halaman sendiri di `/<lang>/materials/<slug>`; URL inilah yang dicetak di stiker NFC dan QR, jadi `slug` di `src/lib/products.ts` tidak boleh diubah setelah dicetak. Katalog `/<lang>/materials` bisa dibuka langsung pada satu kategori: `#stone`, `#wood`, `#aluminium`, `#terrazzo`, `#water`.

Untuk menambah produk: tambahkan entri di `PRODUCTS` (`src/lib/products.ts`) dan teksnya di urutan yang sama di `products.items` kedua kamus. Kolom opsional per produk di kamus, blok di halaman hanya tampil kalau diisi:

- `specs`: `finish`, `size`, `variants`, `technical` (teks bebas, isi hanya dengan data dari SAJIWA).
- `audio`: path narasi "Dengarkan kisahnya" untuk bahasa itu, misalnya `/audio/id/water-heaters.mp3` (file di `public/`).
- `galleryAlt`: teks alt foto tambahan; fotonya didaftarkan di `GALLERY` dalam `src/app/[lang]/materials/[slug]/page.tsx`.
- `src/components/home`, `page`, `layout` : section. Markup ada di Server Component (`Nama.tsx`), animasinya di file klien kecil di sebelahnya (`Nama.motion.tsx`).
- `src/components/motion/` : `scoped()` (pembungkus klien untuk satu section) dan `queue.ts` (setup animasi dijalankan berurutan, satu section per task, supaya tidak ada tugas panjang saat halaman dimuat).
- `src/lib/gsap.ts` : GSAP + plugin yang dipakai semua halaman. Plugin khusus satu halaman diimpor di tempat pakainya (contoh: MorphSVG di `home/Introduction.motion.tsx`).
- `src/proxy.ts` : mengarahkan `/` ke `/en` atau `/id` sesuai bahasa browser.

## Foto

Foto di `public/home` dipanggil lewat komponen `Img` (`src/components/ui/Img.tsx`) yang membuat `srcset` dari varian statis. Setelah menambah atau mengganti foto, jalankan `npm run images`. Tidak ada layanan optimasi gambar, jadi berjalan di host mana pun.

Logotype dan logogram outline disimpan sebagai file di `public/brand/` dan digambar dengan `<use>`, supaya data path yang besar tidak ikut di HTML dan JavaScript setiap halaman.

## Tag, SEO, dan header

- `src/lib/site.ts` : alamat situs (`NEXT_PUBLIC_SITE_URL`, default `https://sajiwa.co.id`) dan `pageMetadata()`, yang mengisi canonical, hreflang (`en`, `id`, `x-default`), Open Graph, dan Twitter card. Setiap halaman baru cukup memanggil `pageMetadata()` di `generateMetadata` dan didaftarkan di `PAGES` supaya masuk sitemap.
- `src/app/robots.ts`, `sitemap.ts`, `manifest.ts` : menghasilkan `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`.
- Ikon dan gambar share ada di `public/` (`favicon.ico`, `icon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `og.jpg`).
- Data terstruktur (schema.org `HomeAndConstructionBusiness`: alamat, koordinat, telepon, Instagram) ada di halaman utama.
- Header keamanan diatur di `next.config.ts` (respons dari Next.js) dan `public/_headers` (file statis di Cloudflare). HSTS diatur dari dasbor Cloudflare.

## Deploy ke Cloudflare

Deploy memakai [OpenNext untuk Cloudflare](https://opennext.js.org/cloudflare) (`wrangler.jsonc`, `open-next.config.ts`, `public/_headers`).

- Jangan set `NEXT_DIST_DIR` saat build Cloudflare: OpenNext membaca folder `.next`.
- `NEXT_PUBLIC_SITE_URL` dan `NEXT_PUBLIC_WHATSAPP_NUMBER` dibaca saat **build**, jadi set di tempat build dijalankan (`.env.local` atau variabel CI), bukan sebagai variabel Worker.
- Build menampilkan dua peringatan dari OpenNext (dukungan `proxy.ts` masih eksperimental, Cache Components belum didukung penuh). Situs ini statis sepenuhnya, jadi keduanya tidak berpengaruh, tetapi cek lagi saat menaikkan versi `@opennextjs/cloudflare` atau Next.js.
