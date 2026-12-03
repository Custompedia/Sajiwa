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

- `src/app/[lang]/` : halaman (home, about, materials, projects, showroom, events, moodboard). Menu "Brand & Material" adalah satu halaman `/<lang>/materials` (`src/app/[lang]/materials/page.tsx`): pembuka dengan tiga angka (kelompok material, brand, produk) yang menghitung naik saat terlihat, lalu satu bab foto layar penuh per kelompok material (`FeatureSection` dari halaman utama, bergantian kiri dan kanan, id `family-<kelompok>`; tombolnya menyaring katalog), katalog (`#catalogue`: grid editorial dengan tombol simpan ke moodboard di setiap kartu, dan filter melayang `page/MaterialsFilterPanel.tsx` yang hanya tampil selama katalog terlihat: pil kaca di tepi kiri pada desktop yang membuka kartu berisi pencarian, chip material dan brand, jumlah hasil, dan atur ulang; tombol bulat di kiri bawah pada ponsel yang membuka bottom sheet), lalu brand di `#brands`, dikelompokkan per material, masing-masing dengan produknya di katalog dan tombol e-katalog. Foto per kelompok material (`FAMILY_PHOTOS`: latar dan foto kartu) dan per brand (`BRAND_IMAGES`), serta kelompok material tiap brand (`BRAND_FAMILY`), diatur di file halaman itu. `/<lang>/brands` (halaman lama) diarahkan permanen (308) ke `/<lang>/materials#brands` oleh `src/proxy.ts`.
- `src/i18n/dictionaries/{en,id}.json` : semua teks. Kedua file harus punya kunci yang sama.
- `src/components/home`, `page`, `layout` : section. Markup ada di Server Component (`Nama.tsx`), animasinya di file klien kecil di sebelahnya (`Nama.motion.tsx`).
- `src/components/motion/` : `scoped()` (pembungkus klien untuk satu section) dan `queue.ts` (setup animasi dijalankan berurutan, satu section per task, supaya tidak ada tugas panjang saat halaman dimuat).
- `src/lib/gsap.ts` : GSAP + plugin yang dipakai semua halaman. Plugin khusus satu halaman diimpor di tempat pakainya (contoh: MorphSVG di `home/Introduction.motion.tsx`, DrawSVG dan CustomEase di `page/About.kit.ts`).
- Halaman About (`page/About*.tsx`) mengikuti bab-bab brand guide (`SAJIWA_BRAND_GUIDE.pdf`). Gerakannya sendiri ada di `page/About.kit.ts` (kicker bergeser masuk, judul muncul per baris dari mask, kalimat besar menebal per kata saat di-scroll, foto mengendap ke bingkainya), sengaja berbeda dari efek khas halaman utama. Halaman produk dan moodboard memakai kit yang sama. Judul dengan kata miring ditulis di kamus dengan bintang: `"Background *Overview*"`.
- `src/components/providers/SmoothScroll.tsx` : Lenis. Setiap pindah halaman lewat link, halaman baru dibuka dari atas (kecuali URL dengan `#anchor` dan tombol back/forward). `isClientNavigation()` memberi tahu animasi pembuka apakah halaman dibuka lewat link (animasi penuh) atau dimuat langsung, misalnya dari NFC (teks langsung tampil tanpa animasi).
- Tombol melayang "Book a Visit" (`layout/WhatsAppButton.tsx`) dan tombol moodboard (`moodboard/MoodboardButton.tsx`) dipasang di semua halaman lewat `PageShell` (halaman utama memasangnya sendiri). Di bawah 1024px keduanya menyingkir selama blok bertanda `data-book-avoid` (aksi di halaman produk, tombol kirim moodboard) melewati bagian bawah layar, supaya tidak menutupi tombol di blok itu (`layout/useStepAside.ts`).
- `src/proxy.ts` : mengarahkan `/` ke `/en` atau `/id` sesuai bahasa browser, dan `/<lang>/brands` ke `/<lang>/materials#brands`.

## Halaman material (NFC / QR)

Setiap produk yang dipajang punya halaman sendiri di `/<lang>/materials/<slug>`; URL inilah yang dicetak di stiker NFC dan QR, jadi `slug` di `src/lib/products.ts` tidak boleh diubah setelah dicetak. Katalog `/<lang>/materials` bisa dibuka langsung pada satu kategori: `#stone`, `#wood`, `#aluminium`, `#terrazzo`, `#water`, `#finishes`, atau satu brand: nama brand dalam huruf kecil dengan tanda hubung, misalnya `#astral`, `#forise-living`. Filter brand hanya menampilkan brand yang punya produk di katalog; isi kolom `brand` di `PRODUCTS` (indeks `brandList.items`) supaya produk muncul di filter dan di daftar brand. Brand tanpa produk di katalog bisa ditaut ke barisnya di daftar brand dengan hash yang sama, misalnya `#primestone`. Pencarian di katalog selalu mencari di seluruh katalog (nama produk, brand, material); chip filter lalu bisa mempersempit hasilnya.

Halaman produk (`page/MaterialsProduct.tsx`) disusun seperti artikel di satu latar cream, dibuat dulu untuk HP yang dipegang di depan materialnya:

1. Breadcrumb kecil (katalog / material / brand) dan judul di tengah.
2. Foto selebar halaman (geser atau thumbnail untuk foto tambahan, ketuk untuk melihat besar).
3. Kolom baca di tengah: deskripsi singkat (`text`), lalu teks lengkap (`story`), lalu spesifikasi yang terisi sebagai daftar kecil (atau kalimat "tersedia atas permintaan").
4. Aksi (`ProductActions.tsx`): Simpan ke moodboard (tombol utama), Tanya via WhatsApp, lalu Minta sampel dan Jadwalkan kunjungan. Pesan WhatsApp berisi nama produk dan link halamannya.
5. Produk lain dari material yang sama, lalu dari brand yang sama, ditambah produk lain di showroom kalau kurang dari tiga.

"Dengarkan ceritanya" (`MaterialsListen.tsx`) melayang di tengah bawah layar sebagai panel kaca gelap. Kalau produk punya `audio`, file itu yang diputar; kalau tidak, browser membacakan judul, deskripsi, dan `story` (Web Speech API) per kalimat dengan suara paling natural untuk bahasa halaman, dan paragraf yang sedang dibaca ditandai. Ada tombol kecepatan (1×, 1,25×, 1,5×, 2×) dan menu pilihan suara; keduanya diingat di browser. Kalau browser tidak punya suara untuk bahasa itu, pemutar menyatakannya dan tidak membaca dengan bahasa lain. Di bawah 1024px pemutar mengisi tepi bawah dan tombol Book a Visit menjadi bulatan di sebelahnya.

Untuk menambah produk:

1. Foto tanpa orang (pemilik tidak mau ada orang di foto produk, termasuk yang kecil atau terpantul di kaca). Sampul ke `public/home/showroom/products/<slug>.webp`, foto tambahan ke `public/home/materials/gallery/<slug>-<n>.webp` (n mulai 2, maksimal tiga foto tambahan), sisi terpanjang 2000px, WebP kualitas 80, lalu jalankan `npm run images`. Kartu katalog memotong sampul ke 4:5 dan halaman produk ke bingkai yang lebih lebar, dan foto bisa dibuka utuh, jadi seluruh bingkai harus bersih.
2. Tambahkan entri di `PRODUCTS` (`src/lib/products.ts`) di kelompok materialnya: `slug`, `image`, `family`, `brand` (hanya kalau label brand terlihat di foto atau brand itu satu-satunya untuk materialnya), dan `position` kalau potongan 4:5 perlu digeser.
3. Tambahkan teksnya (`name`, `text`, `alt`) di urutan yang sama di `products.items` kedua kamus, dan foto tambahannya di `GALLERY` (`src/app/[lang]/materials/[slug]/page.tsx`) dengan `galleryAlt` di kamus.

Kolom opsional per produk di kamus, blok di halaman hanya tampil kalau diisi:

- `story`: teks lengkap, satu string per paragraf. Tanpa `story`, artikel hanya berisi deskripsi singkat.
- `specs`: `finish`, `size`, `variants`, `technical` (teks bebas, isi hanya dengan data dari SAJIWA atau yang terbaca di label produk pada foto).
- `audio`: path narasi "Dengarkan ceritanya" untuk bahasa itu, misalnya `/audio/id/water-heaters.mp3` (file di `public/`). Tanpa `audio`, browser membacakan teksnya.
- `galleryAlt`: teks alt foto tambahan; fotonya didaftarkan di `GALLERY` dalam `src/app/[lang]/materials/[slug]/page.tsx`.

## Moodboard

Tamu menyimpan produk dari halaman produk (dan kartu "lainnya") ke moodboard. Daftarnya disimpan di browser tamu (`localStorage`, `src/lib/moodboard.ts`, tersinkron antar-tab); belum ada backend data tamu. Begitu ada yang tersimpan, muncul tombol kaca gelap melayang dengan jumlahnya (pojok kanan bawah di desktop, di atas tombol Book a Visit di HP; tidak tampil di halaman moodboard sendiri), yang membuka `/<lang>/moodboard` (`components/moodboard/`): kartu produk dengan tombol hapus (bisa diurungkan), kosongkan moodboard, dan "Kirim moodboard via WhatsApp", yang membuka WhatsApp dengan daftar nama produk dan link halamannya. Halaman ini `noindex` dan tidak masuk sitemap. Tombol simpan siap pakai untuk kartu lain: `components/moodboard/SaveToggle.tsx`.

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
