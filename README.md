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

- `src/app/[lang]/` : halaman (home, about, materials, projects, showroom, events, moodboard). Menu "Brand & Material" adalah satu halaman `/<lang>/materials` (`src/app/[lang]/materials/page.tsx`): pembuka dengan tiga angka (kelompok material, brand, produk) yang menghitung naik saat terlihat, lalu satu bab foto layar penuh per kelompok material (`FeatureSection` dari halaman utama, bergantian kiri dan kanan, id `family-<kelompok>`; tombolnya menyaring katalog), katalog (`#catalogue`: grid editorial dengan tombol simpan ke moodboard di setiap kartu, dan filter melayang `page/MaterialsFilterPanel.tsx` yang hanya tampil selama katalog terlihat: pil kaca di tepi kiri pada desktop yang membuka kartu berisi pencarian, chip material dan brand, jumlah hasil, dan atur ulang; tombol bulat di kiri bawah pada ponsel yang membuka bottom sheet), lalu brand di `#brands` (`page/BrandsIndex.tsx`), dikelompokkan per material; tiap brand dengan logonya, asal dan faktanya dari e-katalognya, materialnya dari e-katalog (swatch atau nama seri), produknya di katalog, tombol unduh e-katalog (PDF), dan tanya via WhatsApp (minta e-katalog lewat WhatsApp kalau PDF-nya belum ada). Tiap baris brand bisa ditaut dengan `#brand-<brand>` (misalnya dari halaman produk). Lihat bagian [Brand](#brand). Foto per kelompok material (`FAMILY_PHOTOS`: latar dan foto kartu) dan per brand (`BRAND_IMAGES`; Primestone dan Titanium memakai batu dari e-katalognya sendiri), serta kelompok material tiap brand (`BRAND_FAMILY`), diatur di file halaman itu. `/<lang>/brands` (halaman lama) diarahkan permanen (308) ke `/<lang>/materials#brands` oleh `src/proxy.ts`.
- Halaman Showroom (`src/app/[lang]/showroom/page.tsx`) adalah kunjungan sebelum datang: pembuka dengan rute lima ruang (tautan ke tiap bab), lalu satu bab per ruang sesuai urutan jalan (`page/ShowroomRooms.tsx`, id `room-<ruang>`). Tiap bab dibuka dengan foto layar penuh yang melebar seperti pintu saat digulir, lalu isi ruangnya bergantian hitam dan cream, masing-masing dengan tata letak sendiri, ceritanya, dan "Di ruang ini": produk yang ada di ruang itu, menaut ke halaman produk dan bisa disimpan ke moodboard. Di desktop, rel tipis di tepi kiri (`page/ChapterRail.tsx`, dipakai juga oleh halaman Proyek) menandai ruang yang sedang dilihat dan melompat ke ruang lain. Foto, tata letak, dan produk tiap ruang diatur di `ROOMS` dalam file halaman; teks dan alt foto di `pages.showroom.rooms` kamus, berurutan sama. Tautkan produk ke sebuah ruang hanya kalau foto membuktikan produk itu ada di sana (foto ruangnya memperlihatkan produk itu, atau sampul/galeri produknya diambil di ruang itu).
- `src/i18n/dictionaries/{en,id}.json` : semua teks. Kedua file harus punya kunci yang sama.
- `src/components/home`, `page`, `layout` : section. Markup ada di Server Component (`Nama.tsx`), animasinya di file klien kecil di sebelahnya (`Nama.motion.tsx`).
- `src/components/motion/` : `scoped()` (pembungkus klien untuk satu section) dan `queue.ts` (setup animasi dijalankan berurutan, satu section per task, supaya tidak ada tugas panjang saat halaman dimuat).
- `src/lib/gsap.ts` : GSAP + plugin yang dipakai semua halaman. Plugin khusus satu halaman diimpor di tempat pakainya (contoh: MorphSVG di `home/Introduction.motion.tsx`, DrawSVG dan CustomEase di `page/About.kit.ts`).
- Halaman About (`page/About*.tsx`) mengikuti bab-bab brand guide (`SAJIWA_BRAND_GUIDE.pdf`). Gerakannya sendiri ada di `page/About.kit.ts` (kicker bergeser masuk, judul muncul per baris dari mask, kalimat besar menebal per kata saat di-scroll, foto mengendap ke bingkainya, bingkai yang diberi `data-lean` miring perlahan saat lewat), sengaja berbeda dari efek khas halaman utama. Halaman produk dan moodboard memakai kit yang sama. Judul dengan kata miring ditulis di kamus dengan bintang: `"Background *Overview*"`. Urutan bab dan warna latarnya (tidak ada dua bab berdampingan dengan warna sama, footer hitam) dicatat di `about/page.tsx`. Foto untuk audiens ada di `AUDIENCE` (`about/page.tsx`); semua foto About tanpa orang. Mock-up kolateral dari brand guide (hlm. 26–30) sengaja tidak dipakai: berisi alamat lain, teks lorem ipsum, kartu nama contoh, dan foto orang.
- `src/components/providers/SmoothScroll.tsx` : Lenis. Setiap pindah halaman lewat link, halaman baru dibuka dari atas (kecuali URL dengan `#anchor` dan tombol back/forward). `isClientNavigation()` memberi tahu animasi pembuka apakah halaman dibuka lewat link (animasi penuh) atau dimuat langsung, misalnya dari NFC (teks langsung tampil tanpa animasi).
- Tombol melayang "Book a Visit" (`layout/WhatsAppButton.tsx`) dan tombol moodboard (`moodboard/MoodboardButton.tsx`) dipasang di semua halaman lewat `PageShell` (halaman utama memasangnya sendiri). Di bawah 1024px keduanya menyingkir selama blok bertanda `data-book-avoid` (aksi di halaman produk, tombol kirim moodboard) melewati bagian bawah layar, supaya tidak menutupi tombol di blok itu (`layout/useStepAside.ts`). Pemutar "Dengarkan" juga menyingkir saat baris terakhir footer (hak cipta, `data-listen-avoid`) masuk ke tepi bawah. Bentuk bulat Book a Visit di halaman produk memakai varian Tailwind `listening:` (`globals.css`), yang mengabaikan halaman yang sedang disembunyikan Next.js, supaya tombol kembali menjadi pil penuh setelah meninggalkan halaman produk.
- `src/proxy.ts` : mengarahkan `/` (dan path tanpa bahasa) ke `/en` untuk semua pengunjung, apa pun bahasa browsernya, dan `/<lang>/brands` ke `/<lang>/materials#brands`.

## Halaman material (NFC / QR)

Setiap produk yang dipajang punya halaman sendiri di `/<lang>/materials/<slug>`; URL inilah yang dicetak di stiker NFC dan QR, jadi `slug` di `src/lib/products.ts` tidak boleh diubah setelah dicetak. Katalog `/<lang>/materials` bisa dibuka langsung pada satu kategori: `#stone`, `#wood`, `#aluminium`, `#terrazzo`, `#water`, `#finishes`, atau satu brand: nama brand dalam huruf kecil dengan tanda hubung, misalnya `#astral`, `#forise-living`. Filter brand hanya menampilkan brand yang punya produk di katalog; isi kolom `brand` di `PRODUCTS` (indeks `brandList.items`) supaya produk muncul di filter dan di daftar brand. Brand tanpa produk di katalog bisa ditaut ke barisnya di daftar brand dengan hash yang sama, misalnya `#primestone`. Pencarian di katalog selalu mencari di seluruh katalog (nama produk, brand, material); chip filter lalu bisa mempersempit hasilnya.

Halaman produk (`page/MaterialsProduct.tsx`) disusun seperti artikel di satu latar cream, dibuat dulu untuk HP yang dipegang di depan materialnya:

1. Breadcrumb kecil (katalog / material / brand) dan judul di tengah.
2. Foto selebar halaman (geser atau thumbnail untuk foto tambahan, ketuk untuk melihat besar).
3. Kolom baca di tengah: deskripsi singkat (`text`), lalu teks lengkap (`story`), lalu spesifikasi yang terisi sebagai daftar kecil (atau kalimat "tersedia atas permintaan"), lalu "Pembuatnya" kalau produk punya `brand`: logo, asal dan fakta brand, tautan ke barisnya di Brand & Material, dan unduh e-katalognya.
4. Aksi (`ProductActions.tsx`): Simpan ke moodboard (tombol utama), Tanya via WhatsApp, lalu Minta sampel dan Jadwalkan kunjungan. Pesan WhatsApp berisi nama produk dan link halamannya.
5. Produk lain dari material yang sama, lalu dari brand yang sama, ditambah produk lain di showroom kalau kurang dari tiga.

"Dengarkan ceritanya" (`MaterialsListen.tsx`) melayang di tengah bawah layar sebagai panel kaca gelap. Kalau produk punya `audio`, file itu yang diputar; kalau tidak, browser membacakan judul, deskripsi, dan `story` (Web Speech API) per kalimat dengan suara paling natural untuk bahasa halaman, dan paragraf yang sedang dibaca ditandai. Ada tombol kecepatan (1×, 1,25×, 1,5×, 2×) dan menu pilihan suara; keduanya diingat di browser. Kalau browser tidak punya suara untuk bahasa itu, pemutar menyatakannya dan tidak membaca dengan bahasa lain. Di bawah 1024px pemutar mengisi tepi bawah dan tombol Book a Visit menjadi bulatan di sebelahnya.

Untuk menambah produk:

1. Foto tanpa orang (pemilik tidak mau ada orang di foto produk, termasuk yang kecil atau terpantul di kaca). Sampul ke `public/home/showroom/products/<slug>.webp`, foto tambahan ke `public/home/materials/gallery/<slug>-<n>.webp` (n mulai 2, maksimal tiga foto tambahan), sisi terpanjang 2000px, WebP kualitas 80, lalu jalankan `npm run images`. Kartu katalog memotong sampul ke 4:5 dan halaman produk ke bingkai yang lebih lebar, dan foto bisa dibuka utuh, jadi seluruh bingkai harus bersih.
2. Tambahkan entri di `PRODUCTS` (`src/lib/products.ts`) di kelompok materialnya: `slug`, `image`, `family`, `brand` (hanya kalau label brand terlihat di foto, brand itu satu-satunya untuk materialnya, atau katalog brand itu sendiri menyebut produk ini, seperti portofolio Smartwood untuk pintu ukir di pintu masuk SAJIWA), dan `position` kalau potongan 4:5 perlu digeser.
3. Tambahkan teksnya (`name`, `text`, `alt`) di urutan yang sama di `products.items` kedua kamus, dan foto tambahannya di `GALLERY` (`src/app/[lang]/materials/[slug]/page.tsx`) dengan `galleryAlt` di kamus.

Kolom opsional per produk di kamus, blok di halaman hanya tampil kalau diisi:

- `story`: teks lengkap, satu string per paragraf. Tanpa `story`, artikel hanya berisi deskripsi singkat.
- `specs`: `finish`, `size`, `variants`, `technical` (teks bebas, isi hanya dengan data dari SAJIWA atau yang terbaca di label produk pada foto).
- `audio`: path narasi "Dengarkan ceritanya" untuk bahasa itu, misalnya `/audio/id/water-heaters.mp3` (file di `public/`). Tanpa `audio`, browser membacakan teksnya.
- `galleryAlt`: teks alt foto tambahan; fotonya didaftarkan di `GALLERY` dalam `src/app/[lang]/materials/[slug]/page.tsx`.

## Brand

Data brand ada di tiga tempat, semuanya urut dan bernama sama dengan `brandList.items` di kamus (id brand = nama huruf kecil dengan tanda hubung, `brandId()`):

- `brandList.items` (kedua kamus): `name`, `category`, dan teks dari e-katalog brand itu sendiri: `origin` (siapa dan di mana, hanya kalau tertulis), `about` (satu-dua kalimat fakta), `collections` (nama seri, untuk brand tanpa swatch), `more` (isi katalog di luar swatch yang ditampilkan), `catalogues` (label PDF, urut sama dengan file-nya, kalau perlu label). Isi hanya dengan yang tertulis di katalog; sumbernya dicatat di `src/lib/brands.ts`.
- `src/lib/brands.ts` (`BRAND_ASSETS`): ukuran file logo, daftar PDF e-katalog, dan swatch (nama seperti tertulis di katalog).
- File: logo di `public/brands/logos/<brand>.png`, swatch di `public/brands/swatches/<brand>/<nama>.webp`, e-katalog di `public/catalogues/<file>.pdf`.

Logo selalu tampil satu warna, mengikuti warna teks di sekitarnya (cream di latar gelap, hitam di latar terang), lewat `components/brand/BrandLogo.tsx`: file logonya dipakai sebagai CSS mask, jadi warnanya tidak pernah diubah selain itu. Ukurannya diatur dengan `--logo` (tinggi untuk logo persegi; logo lebar lebih rendah, logo tinggi lebih tinggi, supaya semua terlihat sama besar). Kalau nama brand juga tertulis di sebelahnya, beri `decorative` supaya pembaca layar tidak membacanya dua kali; kalau tidak, logonya membawa nama brand sebagai teks alternatif. Logo dipakai di daftar brand (`#brands`, juga di atas foto brand yang sedang dibaca), di "Pembuatnya" pada halaman produk, dan di bab brand halaman Proyek serta blok brand halaman proyek (`page/BrandMark.tsx`).

Untuk menambah brand:

1. Tambahkan `name` dan `category` di `brandList.items` kedua kamus (urutan ini dipakai di seluruh situs, termasuk indeks `brand` di `PRODUCTS` dan `PROJECTS`, jadi tambahkan di akhir), plus `origin`/`about`/`collections` dari e-katalognya, dan `BRAND_FAMILY` serta `BRAND_IMAGES` di `src/app/[lang]/materials/page.tsx`.
2. Logo: PNG hitam dengan logo di kanal alfa (transparan di luar logo), dipotong rapat, tinggi 160 px (dua kali ukuran tampil terbesar). Logo berwarna dibuat satu warna dengan alfa sesuai tinta (bagian yang lebih terang boleh lebih transparan supaya dua nada logo tetap terbaca). Simpan ke `public/brands/logos/<brand>.png` dan catat ukurannya di `BRAND_ASSETS`. Utamakan file asli dari brand (Drive "Logo Brand"); kalau tidak ada, potong dari sampul e-katalognya.
3. E-katalog: PDF ke `public/catalogues/`, maksimal ±15 MB per file. File yang lebih besar disimpan ulang dengan foto 110–150 dpi, misalnya `gs -sDEVICE=pdfwrite -dPDFSETTINGS=/ebook -dColorImageResolution=150 -dDownsampleColorImages=true -o out.pdf in.pdf`, lalu dicek halamannya masih terbaca. Brand tanpa PDF tetap punya tombol minta e-katalog via WhatsApp.
4. Swatch (opsional): potongan persegi 160 px WebP dari halaman katalog (material saja, tanpa orang), dengan nama persis seperti di katalog, di `swatches` pada `BRAND_ASSETS`.

E-katalog yang ada di Drive "e-catalog" tetapi tidak dipasang: presentasi Astral (`ppt ASTRAL - updated August 2025.pptx`, 280 MB) dan profil perusahaan Madana (Word, 5 halaman; faktanya dipakai di teks brand). SKAYU tidak punya katalog sendiri; katalog Wepece diterbitkan SKAYU International.

## Proyek

Proyek yang sudah selesai disusun **per brand**, mengikuti folder Drive "Project Selesai" (satu folder per brand, di dalamnya satu folder per proyek). Datanya di `src/lib/projects.ts` (`PROJECTS`), teksnya di `projects.items.<slug>` kedua kamus, dan satu kalimat per brand di `projects.brands.<brand>` (nama brand huruf kecil dengan tanda hubung).

`/<lang>/projects`: hero, pembuka cream dengan indeks brand (nomor, nama, material, jumlah proyek; tiap baris melompat ke babnya), lalu satu bab per brand (`page/ProjectsBrands.tsx`, id `brand-<brand>`, urutan sama dengan `brandList.items`), bergantian hitam dan cream. Tiap bab dibuka sama (nomor dan jumlah proyek, nama brand besar, materialnya, kalimat brand, tautan ke brand di `/<lang>/materials#<brand>`), lalu proyeknya dalam tata letak sendiri yang dipilih di `LAYOUTS` (`src/app/[lang]/projects/page.tsx`): `feature` (proyek utama lebar, sisanya sebaris di bawahnya), `tower` (proyek utama tinggi, sisanya bertingkat di sampingnya), `mosaic` (proyek utama di samping grid), `split` (proyek utama di samping tumpukan dua), `ledger` (baris ringkas dengan foto kecil dan kapasitas, di latar terracotta; untuk banyak proyek kecil seperti Daalderop). Brand baru tanpa entri di `LAYOUTS` memakai `feature`, yang juga cocok untuk satu proyek. Foto brand yang tidak masuk folder proyek mana pun (misalnya foto lepas di folder Astral) tampil di akhir babnya sebagai "Karya lain yang sudah selesai" (`BRAND_MORE` di `src/lib/projects.ts`, alt di `projects.more.<brand>`), tanpa nama atau lokasi; fotonya bisa dibuka besar tetapi bukan tautan. Kepala bab dan blok brand di halaman proyek memakai `page/BrandMark.tsx`: satu-satunya tempat logo brand nanti dipasang. Di desktop, rel di tepi kiri (`page/ChapterRail.tsx`) menandai brand yang sedang dilihat. Seluruh kartu adalah tautan ke halaman proyek, yang dibuka dari atas; kartu proyek yang punya video memutar loop-nya saat kursor di atasnya (hanya perangkat dengan pointer halus; video baru diunduh saat itu).

`/<lang>/projects/<slug>` (`page/ProjectDetail.tsx`) disusun seperti artikel di satu latar cream: breadcrumb (Proyek / brand), judul di tengah dan cakupan pekerjaannya, sampul besar (dua foto tegak berdampingan kalau sampulnya tegak), deskripsi dan fakta (brand, material, lokasi dan kapasitas kalau ada), foto lain dalam baris yang tingginya disamakan, brand di balik proyek (dengan tautan ke Brand & Material dan "Material yang dipakai" kalau ada), lalu proyek lain dari brand yang sama. Setiap foto bisa dibuka besar (`page/Lightbox.tsx`). Proyek dengan `video: true` membuka sampulnya dengan loop tanpa suara di samping foto tegak pertamanya (`page/LoopVideo.tsx`): diputar hanya selama terlihat, berhenti di luar layar, punya tombol jeda, dan di reduced motion hanya menampilkan poster; ponsel memuat versi 576×720. Halaman proyek punya metadata sendiri (sampul sebagai gambar share), data terstruktur schema.org `CreativeWork` (halaman daftar: `CollectionPage` dengan `ItemList`), masuk sitemap, dan slug yang tidak dikenal mendapat 404 sungguhan (`src/proxy.ts`). Bagian Projects di halaman utama menampilkan proyek bertanda `featured`, masing-masing dengan tautan ke halamannya.

Untuk menambah proyek:

1. Pilih foto tanpa orang (termasuk pantulan dan orang kecil di kejauhan), utamakan yang rapi dan sudah selesai (bukan foto pemasangan). Aslinya ke `assets-src/fullres/projects__<brand>__<slug>__<n>__<file>`, versi web ke `public/home/projects/<slug>/<n>.webp` (n mulai 1, foto 1 adalah sampul), sisi terpanjang 2000px, WebP kualitas 80, lalu `npm run images`.
2. Tambahkan entri di `PROJECTS`: `slug` (jangan diubah setelah dibagikan), `brands` (indeks `brandList.items`; brand pertama yang memimpin), `photos: shots("<slug>", <jumlah>)` dengan `object-position` per foto kalau potongannya perlu digeser, `place` dan `capacity` hanya kalau tertulis di nama folder, `products` (slug katalog) hanya kalau foto memperlihatkan label brand pada produk itu, `cover` kalau bab brand lain sebaiknya memakai foto lain, dan `featured` untuk halaman utama. Urutan di `PROJECTS` adalah urutan di bab brandnya; proyek pertama tampil sebagai proyek utama.
3. Video (opsional): pilih klip yang stabil dan tanpa orang, simpan aslinya ke `assets-src/videos/projects__<brand>__<slug>__<file>`, lalu jalankan `scripts/encode-loop.sh <klip> <slug> <mulai> <durasi> <kecepatan> <posisi-vertikal>` (klip diputar maju lalu mundur supaya loop tanpa lompatan, dipotong 4:5, AV1 + H.264, desktop 864×1080 dan ponsel 576×720, ditulis bersama `loop-poster.jpg` ke `public/home/projects/<slug>/`), lalu set `video: true`. Target ukuran: desktop ≤ 2 MB, ponsel ≤ 1 MB.
4. Foto dengan orang boleh dipakai setelah orangnya dihapus dengan Codex (perintah di komentar `src/lib/projects.ts`); bandingkan hasilnya dengan aslinya dan tolak yang terlihat diedit. Catat foto yang diedit di komentar itu.
5. Tambahkan teksnya di `projects.items.<slug>` kedua kamus: `name`, `scope` (cakupan singkat, misalnya "Inti lift berlapis batu menyala"), `text` (deskripsi faktual dari foto dan nama folder: tanpa tahun, luas, arsitek, atau lokasi yang tidak tertulis), dan `alts` (urutan sama dengan foto). Brand baru juga perlu kalimat di `projects.brands`.

## Moodboard

Tamu menyimpan produk dari halaman produk (dan kartu "lainnya") ke moodboard. Daftarnya disimpan di browser tamu (`localStorage`, `src/lib/moodboard.ts`, tersinkron antar-tab); belum ada backend data tamu. Begitu ada yang tersimpan, muncul tombol kaca gelap melayang dengan jumlahnya (pojok kanan bawah di desktop, di atas tombol Book a Visit di HP; tidak tampil di halaman moodboard sendiri), yang membuka `/<lang>/moodboard` (`components/moodboard/`): kartu produk dengan tombol hapus (bisa diurungkan), kosongkan moodboard, dan "Kirim moodboard via WhatsApp", yang membuka WhatsApp dengan daftar nama produk dan link halamannya. Halaman ini `noindex` dan tidak masuk sitemap. Tombol simpan siap pakai untuk kartu lain: `components/moodboard/SaveToggle.tsx`.

## Talks & Events

Event diumumkan di Luma, lalu dicatat di situs. `/<lang>/events` berisi hero, papan pengumuman (tab Mendatang/Lampau dengan jumlahnya, filter jenis yang baru muncul kalau satu tab punya minimal empat acara dengan lebih dari satu jenis, dan kartu poster 4:5, empat per baris dari 1280px, yang seluruhnya bisa diklik; tab Mendatang yang kosong menampilkan ajakan mengikuti @bysajiwa), kolase dokumentasi dua belas foto dari acara lampau (`page/EventCollage.tsx`, foto bisa dibuka besar di `page/Lightbox.tsx`, lightbox yang sama dengan galeri produk dan proyek), lalu pita cream "jadwal baru diumumkan di Instagram". Halaman tiap acara, `/<lang>/events/<slug>`, mengikuti proporsi halaman event Luma (kolom ±56rem, huruf sans): poster dan penyelenggara di kiri; judul, tanggal, lokasi, panel Registration, "About the event" (pembuka, agenda dari data sesi, lalu bagian tambahan), dan Lokasi dengan peta datar situs (`home/location`, tanpa embed Google) di kanan; di ponsel satu kolom dengan judul paling atas. Latarnya gradasi yang bergerak pelan dengan grain halus (`page/EventBackdrop.tsx`, CSS saja, diam saat reduced motion), diwarnai dari warna kunci poster (`c` di `image-manifest.json`, dihitung `npm run images`), diredam supaya teks cream tetap lolos AA. Acara yang sudah lewat menampilkan "Acara ini sudah selesai" dan galeri fotonya; acara mendatang punya tombol "Tambah ke Google Calendar". Halaman acara punya metadata sendiri (poster sebagai gambar share), data terstruktur schema.org `Event`, dan masuk sitemap.

Mendatang atau lampau dihitung dari jam akhir acara: saat build untuk HTML, lalu dicek ulang dengan jam pengunjung di browser (`page/useNow.ts`), jadi acara yang selesai setelah deploy terakhir pindah ke Lampau dengan sendirinya. Situs tetap statis; acara baru tetap perlu deploy.

Untuk menambah acara:

1. Poster 4:5 (1080 × 1350, ukuran feed Instagram) ke `public/home/events/<slug>.webp`. Foto dokumentasi (boleh ada orang, pilih yang rapi: tidak sedang berkedip, mengunyah, atau main HP) ke `public/home/events/<slug>-<n>.webp`, sisi terpanjang 2000px, WebP kualitas 80; aslinya ke `assets-src/fullres/events__<slug>__<n>__<file>`. Lalu `npm run images`.
2. Tambahkan entri di `EVENTS` (`src/lib/events.ts`): `slug` (jangan diubah setelah dibagikan), `type` (`talk`, `workshop`, `exhibition`, `tour`), `startsAt`/`endsAt` dalam ISO 8601 dengan zona (`2026-10-23T13:30:00+07:00`; `dateOnly: true` kalau jamnya tidak diumumkan), `venue` (nama, alamat, kota, link Maps), `poster`, `sessions` (nama, jam, `offline`/`online`/`hybrid`, pembicara), `speakers`, `hosts`, `lumaUrl` atau `registrationUrl` (tanpa keduanya pendaftaran lewat WhatsApp), `registration` (`open`, `full`, `closed`), dan `gallery` setelah acaranya selesai. Bentuknya mengikuti objek event di API Luma (`start_at`, `end_at`, `timezone`, `cover_url`, `url`), supaya nanti bisa diisi otomatis dari Luma atau CMS.
3. Tambahkan teksnya di `events.items.<slug>` kedua kamus: `title`, `summary` (kartu, share, hasil pencarian), `about` (paragraf pembuka), `sections` (bagian lain "About", misalnya info praktis: `title` dengan `text` dan/atau `list`; agenda tidak perlu ditulis, diambil dari `sessions`), `posterAlt`, dan `galleryAlt` (urutan sama dengan `gallery`). Isi hanya dengan fakta dari SAJIWA atau penyelenggara.

Acara contoh untuk menilai tata letak banyak kartu ada di `src/lib/events.samples.ts`, berlabel "Sample / Contoh" dan berjudul jelas karangan. `getEvents()` hanya memuatnya saat `NODE_ENV` adalah `development`, jadi tidak pernah ikut build produksi, sitemap, atau metadata.

## Foto

Foto di `public/home` dipanggil lewat komponen `Img` (`src/components/ui/Img.tsx`) yang membuat `srcset` dari varian statis. Setelah menambah atau mengganti foto, jalankan `npm run images`. Tidak ada layanan optimasi gambar, jadi berjalan di host mana pun.

Supaya foto sudah ada saat animasinya berjalan (di jaringan nyata, bukan hanya di lokal):

- Varian dibuat di lebar 320, 640, 1080, dan 1600 px. Isi `sizes` sesuai lebar slot yang sebenarnya; untuk foto yang dipotong mengisi bingkai berbentuk lain (`object-cover`), `sizes` harus mengikuti lebar foto yang dilukis, bukan lebar kotaknya.
- `PhotoWarmup` (`src/components/ui/PhotoWarmup.tsx`, dipasang di layout) mulai mengunduh foto lazy saat masih tiga layar di depan; jarak bawaan browser (sekitar 1250px) lebih pendek dari waktu unduh foto di koneksi ponsel.
- Intro layar pertama yang menampilkan foto (hero halaman, sampul produk dan proyek, poster acara) dimulai lewat `whenPhotoReady` (`src/components/motion/photoReady.ts`): tween dibuat `paused`, lalu diputar begitu fotonya selesai dimuat, paling lama 1,5 detik.
- Foto hero halaman tetap `loading="lazy"`: dengan `eager`, hero halaman yang di-prefetch Next ikut terunduh.

Logotype dan logogram outline disimpan sebagai file di `public/brand/` dan digambar dengan `<use>`, supaya data path yang besar tidak ikut di HTML dan JavaScript setiap halaman.

## Font

Huruf judul (Newsreader) dan huruf isi (Nunito Sans) adalah padanan sementara untuk font brand berlisensi (Bentinck / Avenir Medium). Keduanya berlisensi SIL Open Font License dan filenya disimpan di `src/assets/fonts/` (subset latin), dimuat lewat `next/font/local` di `src/lib/fonts.ts`. Build tidak mengunduh font dari Google: file yang diunduh saat build bisa berganti versi dan menggeser pemenggalan baris. Saat SAJIWA mengirim font berlisensi, ganti file dan definisinya di `src/lib/fonts.ts`; nama variabel CSS (`--font-heading-face`, `--font-body-face`) tetap.

## Halaman 404

Satu layar hitam tanpa header dan footer (`src/components/page/NotFound.tsx`): logogram, "404", satu kalimat, dan tombol kembali ke beranda, dalam bahasa Inggris. `src/app/global-not-found.tsx` menyajikannya untuk URL yang tidak cocok dengan rute mana pun (fitur `experimental.globalNotFound` di `next.config.ts`, karena root layout ada di bawah `[lang]`); slug produk, proyek, dan acara yang tidak dikenal diarahkan ke sana oleh `src/proxy.ts` supaya statusnya benar-benar 404. `src/app/[lang]/not-found.tsx` memakai komponen yang sama untuk `notFound()` yang dipanggil di dalam halaman.

## Tag, SEO, dan header

- `src/lib/site.ts` : alamat situs (`NEXT_PUBLIC_SITE_URL`, default `https://sajiwa.co.id`) dan `pageMetadata()`, yang mengisi canonical, hreflang (`en`, `id`, `x-default`), Open Graph, dan Twitter card. Setiap halaman baru cukup memanggil `pageMetadata()` di `generateMetadata` dan didaftarkan di `PAGES` supaya masuk sitemap.
- `src/app/robots.ts`, `sitemap.ts`, `manifest.ts` : menghasilkan `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`.
- Ikon dan gambar share ada di `public/` (`favicon.ico`, `icon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `og.jpg`).
- Data terstruktur (schema.org `HomeAndConstructionBusiness`: alamat, koordinat, telepon, Instagram) ada di halaman utama. Halaman acara memuat schema.org `Event` masing-masing, dan `pageMetadata()` menerima `image` untuk gambar share selain `og.jpg` (poster acara).
- Header keamanan diatur di `next.config.ts` (respons dari Next.js) dan `public/_headers` (file statis di Cloudflare). HSTS diatur dari dasbor Cloudflare.

## Deploy ke Cloudflare

Deploy memakai [OpenNext untuk Cloudflare](https://opennext.js.org/cloudflare) (`wrangler.jsonc`, `open-next.config.ts`, `public/_headers`). Worker-nya `sajiwa-web` di akun Cloudflare Custompedia, live di `https://sajiwa-web.hello-aaf.workers.dev`.

Build berjalan di Cloudflare (Workers Builds), tidak memakai GitHub Actions: setiap push ke `main` di `github.com/Custompedia/Sajiwa` dibangun dan di-deploy otomatis. Setelannya di dasbor, Workers & Pages > `sajiwa-web` > Settings > Build:

| Setelan | Nilai |
|---|---|
| Git repository | `Custompedia/Sajiwa`, branch produksi `main` |
| Build command | `npx opennextjs-cloudflare build` |
| Deploy command | `npx opennextjs-cloudflare deploy` |
| Non-production branch deploy command | `npx opennextjs-cloudflare upload` (versi preview, tidak mengganti produksi) |
| Root directory | `/` |
| Build variables | `NEXT_PUBLIC_SITE_URL` (alamat situs yang live, tanpa `/` di akhir); `NEXT_PUBLIC_WHATSAPP_NUMBER` opsional (default `6282260393160`) |

Versi Node untuk build dikunci di `.node-version`. Entri Worker adalah `worker.mjs`: Worker OpenNext ditambah jawaban byte range (206) untuk file `.mp4`, karena aset statis Workers selalu mengirim file utuh (200) dan Safari/iOS tidak memutar video tanpa 206. Karena itu `run_worker_first` di `wrangler.jsonc` berisi `/home/*.mp4`; video baru di luar `public/home/` perlu ditambahkan ke pola itu.

Untuk mengetes sebelum produksi, `npx opennextjs-cloudflare upload` mengunggah versi baru tanpa menggantikan produksi dan memberi URL preview; setelah dicek, `npx wrangler versions deploy <version-id>@100%`. `npm run cf:preview` (wrangler dev lokal) saat ini membalas 500 untuk halaman, juga tanpa `worker.mjs`, sementara build yang sama berjalan normal di Cloudflare, jadi pakai URL preview. Deploy manual dari komputer tetap bisa: `npm run cf:deploy` (perlu `npx wrangler login` ke akun yang sama). Rollback: Workers & Pages > `sajiwa-web` > Deployments, pilih versi sebelumnya > Rollback, atau `npx wrangler rollback`.

- Jangan set `NEXT_DIST_DIR` saat build Cloudflare: OpenNext membaca folder `.next`.
- `NEXT_PUBLIC_SITE_URL` dan `NEXT_PUBLIC_WHATSAPP_NUMBER` dibaca saat **build**, jadi set di tempat build dijalankan (`.env.local` atau variabel CI), bukan sebagai variabel Worker.
- Build menampilkan dua peringatan dari OpenNext (dukungan `proxy.ts` masih eksperimental, Cache Components belum didukung penuh). Situs ini statis sepenuhnya, jadi keduanya tidak berpengaruh, tetapi cek lagi saat menaikkan versi `@opennextjs/cloudflare` atau Next.js.
