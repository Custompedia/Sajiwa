# SAJIWA Website

Website SAJIWA (showroom material, BSB City Semarang). Next.js 16 (App Router, Turbopack), React 19, Tailwind v4, GSAP + Lenis untuk animasi dan scroll, three.js (react-three-fiber) untuk peta lokasi 3D di desktop (`home/location/LocationMap.tsx`; kalau browser tidak bisa membuat WebGL2, atau peta 3D gagal dipasang, peta datar dengan pin yang dipakai di ponsel tampil di tempatnya, dan halaman tidak ikut jatuh). Dua bahasa: `/en` dan `/id`.

> Versi Next.js di proyek ini punya perubahan dari versi lama. Baca `AGENTS.md` dan dokumentasi di `node_modules/next/dist/docs/` sebelum mengubah kode.

## Arah desain

Atas permintaan klien (Des 2026): dua warna saja, hitam dan putih, section berselang-seling. Coklat dari brand manual hanya diselipkan sebagai aksen (permintaan pemilik), di empat tempat: loader pembuka (logogram terracotta dan persentase taupe di atas cream), tombol "Book a Visit" (terracotta, hitam saat hover), kicker section dan label footer (terracotta di putih, terracotta-light di hitam), logogram di navbar saat di-hover, dan blok teks yang diseleksi. Satu section utuh memakai palet hangat yang lama (permintaan pemilik): peta "Around Sajiwa" di beranda, dengan latar dan jalan cream, pin taupe, dan pin "Sajiwa Gallery" berupa pil terracotta. Bukan untuk latar, judul, atau teks isi. Satu gagasan dan satu foto per section: tidak ada foto di atas foto latar, tidak ada teks besar di atas foto selain hero, teks pendek. Detail (produk, swatch, e-katalog) ada di halaman merek, bukan di halaman depan. Susunan acuannya halaman Brand & Material: satu judul serif besar, di bawahnya kolom sempit teks sans kecil di samping satu foto; judul selalu serif, deskripsi dan label selalu sans yang jelas lebih kecil. Foto berbingkai siku di semua halaman; yang bulat hanya kontrol kecil (tombol, chip, swatch). Beranda adalah ringkasan seluruh situs, hitam dan putih berselang-seling (`src/app/[lang]/page.tsx`): hero, Introduction (hitam, latar bayangan daun, dua bingkai foto yang bertransisi), peta sekitar (putih), Brand Values (hitam, `home/Values.tsx`: kata "CURATED" selebar layar yang hurufnya masuk satu per satu dari kanan, pernyataan serif di samping dua foto dalam bingkai miring SAJIWA, fasad dari depan dan nama di dinding marmer, yang terbuka ke atas lalu bergeser beda kecepatan saat di-scroll, lalu lima nilai bernomor), Walkthrough (putih, judul besar dengan deretan foto bersudut membulat), Brand & Material (hitam: lima merek dengan kalimat pertama `about`, foto showroom-nya, dan tautan ke halaman merek), Projects (putih), lalu Events & Activity (hitam, `home/EventsPreview.tsx`: judul dan paragraf yang menjelaskan programnya beserta jenis acaranya, lalu acara terdekat sebagai kartu utama berisi poster, tanggal, judul, ringkasan, dan tombol ke halamannya; kalau hanya satu acara kartu itu selebar section, kalau lebih, sampai tiga berikutnya tampil sebagai kartu kecil di kolom samping "Also coming up"; kalau tidak ada acara mendatang, sampai empat acara lampau terbaru dengan label "Latest" dan "Earlier"; teksnya di `homeEvents` kamus). Judul Brand & Material dan Projects berupa kicker kecil, tidak ada teks di atas fotonya. Dua section punya transisi masuk sendiri, digerakkan clip-path yang ikut scroll di `home/HomeTransitions.tsx` (satu file, dijalankan setelah semua section supaya posisinya memperhitungkan pin Walkthrough): Brand Values mulai sebagai kartu bersudut bulat yang lebih sempit lalu melebar (huruf CURATED baru terbang masuk setelah kartunya terbuka penuh), dan Brand & Material naik dengan tepi atas miring seperti bingkai SAJIWA. Setelah terbuka penuh clip-path dilepas. Foto Introduction masuk dan keluar dengan skala dan opacity saja; blur pada layer selebar layar sempat membuat frame turun ke 33–50 ms. Token warna dan aturannya ada di `src/app/globals.css`. Tidak ada halaman Showroom; `/showroom` diarahkan ke beranda.

## Merek

SAJIWA membawa lima merek, sesuai folder Drive "Project Selesai": Astral, Primestone, Smartwood, SKAYU (dengan produknya, Wepece) dan Daalderop. Brand dan materialnya diatur di admin (lihat "CMS (admin)"); isi bawaannya ada di `brandList.items` dan `BRAND_ASSETS` (`src/lib/brands.ts`). Bagian lain README yang masih menyebut merek lain sudah tidak berlaku. Brand & Material memakai foto showroom (barang yang dipajang, per merek); portofolio proyek hanya ada di halaman Proyek. Setiap barang showroom mengikuti merek materialnya (aturan pemilik, lihat komentar di `src/lib/products.ts`); pembagian itu perlu dikonfirmasi klien.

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

- `src/app/[lang]/` : halaman (home, about, materials, brands, projects, events, careers, moodboard). Menu "Brand & Material" adalah `/<lang>/materials` (`src/app/[lang]/materials/page.tsx`, `page/BrandsList.tsx`): indeks semua brand di `brandList.items` di satu latar putih, sengaja tenang (masukan klien, acuan rasa: daftar brand Stonestyle). Judul kecil dan satu kalimat, lalu brand satu per satu (id `brand-<brand>`): nama (besar, serif), kategori, paragraf `about`, dua-tiga fakta (kelompok material, asal kalau tertulis, jumlah produk yang dipajang), swatch sebagai bulatan kecil, paling banyak satu foto (`photo` di `BRAND_ASSETS`; tanpa foto kalau situs tidak punya foto karya brand itu), dan tautan "Lihat brand". Seluruh baris adalah tautan ke halaman brandnya. Di desktop, rel tipis di tepi kiri (`page/ChapterRail.tsx`, mode `dense`) menandai brand yang sedang dilihat. Penutupnya satu ajakan tanya via WhatsApp. Tidak ada foto layar penuh, grid katalog, atau filter di halaman ini. Detailnya ada di `/<lang>/brands/<brand>` (`src/app/[lang]/brands/[brand]/page.tsx`, `page/BrandDetail.tsx`), juga putih: nama, teks `about`, fakta, unduh e-katalog (atau minta via WhatsApp kalau PDF-nya belum ada) dan tanya via WhatsApp, satu foto, material dari e-katalog (swatch bernama atau nama seri), produk brand itu yang dipajang (kartu ke halaman produk, bisa disimpan ke moodboard), proyeknya yang sudah selesai, dan tautan kembali ke semua brand. Blok yang kosong tidak ditampilkan. Halaman brand punya metadata sendiri, masuk sitemap, dan id yang tidak dikenal mendapat 404 sungguhan (`src/proxy.ts`). Gerakannya hanya judul yang naik per baris dan blok yang naik pelan saat terlihat (`page/Brands.motion.tsx`).
- `src/i18n/dictionaries/{en,id}.json` : semua teks. Kedua file harus punya kunci yang sama.
- `src/components/home`, `page`, `layout` : section. Markup ada di Server Component (`Nama.tsx`), animasinya di file klien kecil di sebelahnya (`Nama.motion.tsx`).
- `src/components/motion/` : `scoped()` (pembungkus klien untuk satu section) dan `queue.ts` (setup animasi dijalankan berurutan, satu section per task, supaya tidak ada tugas panjang saat halaman dimuat).
- Gerak yang ikut scroll harus murah per frame. Elemen besar berfoto yang digeser tween scrub sepanjang section (`.walk-strip`, `.intro-parallax`) diberi `will-change-transform`: tanpa itu Chrome menggambar ulang seluruh elemen setiap frame karena posisinya bergeser sepersekian piksel. Ukur dulu sebelum menambah layer: untuk foto Materials/Projects di beranda dan foto footer layer sendiri tidak mempercepat apa pun, jadi tidak dipasang. Jangan biarkan `filter` (juga `blur(0px)`) atau `mix-blend-*` aktif di elemen besar saat hasilnya tidak berbeda; masing-masing menambah satu lintasan gambar layar penuh per frame. Kalau ada teks diam di atas foto itu, atau fotonya berhenti di posisi pecahan piksel (kolase event), `will-change` permanen membuat teks kehilangan antialiasing subpiksel dan foto sedikit lebih lembut saat diam; pasang hanya selama bergerak dan lepas di `scrollEnd` ScrollTrigger, seperti foto `PageHero` (`page/PageHero.motion.tsx`).
- `src/lib/gsap.ts` : GSAP + plugin yang dipakai semua halaman. Plugin khusus satu halaman diimpor di tempat pakainya (contoh: MorphSVG di `home/Introduction.motion.tsx`, DrawSVG dan CustomEase di `page/About.kit.ts`).
- Halaman About (`about/page.tsx`) disederhanakan atas permintaan klien (Des 2026); isinya mengikuti post peluncuran di Instagram @bysajiwa (7 slide dan caption-nya) dan brand guide (`SAJIWA_BRAND_GUIDE.pdf`), putih dan hitam berselang-seling: hero (kalimat pembuka caption), lalu satu section awal "Sajiwa" (putih, `page/AboutIntro.tsx`) yang menggabungkan apa itu Sajiwa, arti nama (SA·JIWA = satu hati), huruf A yang melengkung, dan logogram, yang dulu tiga section terpisah: judul slide 1 *Where Materials Meet Purpose* (bahasa Inggris di kedua bahasa, seperti di post) dalam satu baris selebar konten mulai 768px (ukurannya mengikuti lebar kontainer, `cqi`; di ponsel dua baris), kata-katanya naik satu per satu; di bawahnya teks caption dengan info tiga pendiri di sampingnya, supaya section-nya muat kira-kira satu layar; section ini sengaja tanpa foto (permintaan pemilik); lalu tiga catatan di bawah satu garis, masing-masing dengan gambarnya (A dan logogram menggambar garisnya dulu lalu terisi); "Setiap Material Memiliki Peran" (hitam: pernyataan dari slide 2 yang "terisi" saat dibaca, dua foto berdampingan yang bergeser pelan, `page/AboutStory.tsx`); "Mengenal material lebih dekat" (putih, slide 4 dan 5: melihat, merasakan, memahami, memadukan di empat kuadran, `page/AboutPurpose.tsx`); rekan kerja (hitam, judul dan pengantar dari slide 6, `page/AboutAudience.tsx` dan `.motion.tsx`: di layar landscape mulai 1024px satu adegan yang di-scrub sepanjang `h-[800vh]`; foto keenam audiens datang sebagai kepingan puzzle di samping judul, tampilan zoom ke keping pertama, lalu deretan frame bergeser ke kiri tanpa putus; tiap frame membawa nomor, nama, dan kalimatnya sendiri dengan bayangan, dengan garis progres di kanan bawah; letak kepingan dan rasio zoom ada di `page/AboutAudience.puzzle.ts`; di ponsel, tablet portrait, dan reduced motion audiens tampil sebagai daftar dengan fotonya masing-masing); "Lebih dari sekadar showroom material" (putih, slide 3: kolase foto gedung yang terbuka menjadi foto selayar penuh, `page/AboutBuilding.tsx`); dan penutup "Temukan perspektif baru dalam memilih material" (putih, slide 7) dengan tombol jadwalkan kunjungan via WhatsApp dan tautan ke Brand & Material (`page/AboutClosing.tsx`). Yang di-pin hanya gedung dan adegan rekan kerja; animasi yang mengikuti scroll hanya memakai transform dan opacity. Bab tanpa pin memakai satu gerakan bersama (`page/About.motion.tsx`, dikendalikan nama kelas `ab-*` di markup) dari `page/About.kit.ts` (kicker bergeser masuk, judul muncul per baris dari mask, foto mengendap ke bingkainya; kit yang sama dipakai halaman produk, proyek, event, dan moodboard). Foto About bersudut membulat (1.25rem), seperti Walkthrough di beranda. Judul dengan kata miring ditulis di kamus dengan bintang: `"Partner dalam *Mewujudkan* Visi Desain Anda"` (Title Case dan kata miring mengikuti post Instagram). Semua foto About tanpa orang. Mock-up kolateral dari brand guide (hlm. 26–30) sengaja tidak dipakai: berisi alamat lain, teks lorem ipsum, kartu nama contoh, dan foto orang.
- `src/components/providers/SmoothScroll.tsx` : Lenis. Setiap pindah halaman lewat link, halaman baru dibuka dari atas (kecuali URL dengan `#anchor` dan tombol back/forward). `isClientNavigation()` memberi tahu animasi pembuka apakah halaman dibuka lewat link (animasi penuh) atau dimuat langsung, misalnya dari NFC (teks langsung tampil tanpa animasi).
- Tombol melayang "Book a Visit" (`layout/WhatsAppButton.tsx`) dan tombol moodboard (`moodboard/MoodboardButton.tsx`) dipasang di semua halaman lewat `PageShell` (halaman utama memasangnya sendiri). Di bawah 1024px keduanya menyingkir selama blok bertanda `data-book-avoid` (aksi di halaman produk, tombol kirim moodboard) melewati bagian bawah layar, supaya tidak menutupi tombol di blok itu (`layout/useStepAside.ts`). Pemutar "Dengarkan" juga menyingkir saat baris terakhir footer (hak cipta, `data-listen-avoid`) masuk ke tepi bawah. Bentuk bulat Book a Visit di halaman produk memakai varian Tailwind `listening:` (`globals.css`), yang mengabaikan halaman yang sedang disembunyikan Next.js, supaya tombol kembali menjadi pil penuh setelah meninggalkan halaman produk.
- `src/proxy.ts` : mengarahkan `/` (dan path tanpa bahasa) ke `/en` untuk semua pengunjung, apa pun bahasa browsernya, dan `/<lang>/brands` (alamat lama daftar brand) ke `/<lang>/materials`. Slug produk, proyek, acara, dan id brand yang tidak dikenal diberi 404 di sini.

## Halaman material (NFC / QR)

Setiap produk yang dipajang punya halaman sendiri di `/<lang>/materials/<slug>`; URL inilah yang dicetak di stiker NFC dan QR, jadi alamatnya dikunci di admin setelah di-publish, dan `slug` di `src/lib/products.ts` tidak boleh diubah. Produk tampil di halaman brandnya (`/<lang>/brands/<brand>`, kalau kolom `brand` di `PRODUCTS` terisi), di "lainnya" pada halaman produk lain, dan di sitemap; produk tanpa brand tetap bisa dibuka lewat URL-nya. Tidak ada lagi grid katalog di `/<lang>/materials`.

Halaman produk (`page/MaterialsProduct.tsx`) disusun seperti artikel di satu latar putih, dibuat dulu untuk HP yang dipegang di depan materialnya:

1. Breadcrumb kecil (Brand & Material / material / brand; brand menaut ke halaman brandnya) dan judul di tengah.
2. Foto selebar halaman (geser atau thumbnail untuk foto tambahan, ketuk untuk melihat besar).
3. Kolom baca di tengah: deskripsi singkat (`text`), lalu teks lengkap (`story`), lalu spesifikasi yang terisi sebagai daftar kecil (atau kalimat "tersedia atas permintaan"), lalu "Pembuatnya" kalau produk punya `brand`: nama, asal dan fakta brand, tautan ke halaman brandnya, dan unduh e-katalognya.
4. Aksi (`ProductActions.tsx`): Simpan ke moodboard (tombol utama), Tanya via WhatsApp, lalu Minta sampel dan Jadwalkan kunjungan. Pesan WhatsApp berisi nama produk dan link halamannya.
5. Produk lain dari material yang sama, lalu dari brand yang sama, ditambah produk lain di showroom kalau kurang dari tiga.

"Dengarkan ceritanya" (`MaterialsListen.tsx`) melayang di tengah bawah layar sebagai panel kaca gelap. Kalau produk punya `audio`, file itu yang diputar; kalau tidak, browser membacakan judul, deskripsi, dan `story` (Web Speech API) per kalimat dengan suara paling natural untuk bahasa halaman, dan paragraf yang sedang dibaca ditandai. Ada tombol kecepatan (1×, 1,25×, 1,5×, 2×) dan menu pilihan suara; keduanya diingat di browser. Kalau browser tidak punya suara untuk bahasa itu, pemutar menyatakannya dan tidak membaca dengan bahasa lain. Di bawah 1024px pemutar mengisi tepi bawah dan tombol Book a Visit menjadi bulatan di sebelahnya.

Produk ditambah dan diubah di admin (menu Material), tanpa deploy: foto tanpa orang (termasuk yang kecil atau terpantul di kaca), seluruh bingkai bersih, dan spesifikasi hanya dari SAJIWA atau label produknya.

Langkah di bawah hanya untuk konten bawaan, yang tampil kalau database tidak terbaca dan menjadi isi awal database:

1. Foto tanpa orang (pemilik tidak mau ada orang di foto produk, termasuk yang kecil atau terpantul di kaca). Sampul ke `public/home/showroom/products/<slug>.webp`, foto tambahan ke `public/home/materials/gallery/<slug>-<n>.webp` (n mulai 2, maksimal tiga foto tambahan), sisi terpanjang 2000px, WebP kualitas 80, lalu jalankan `npm run images`. Kartu katalog memotong sampul ke 4:5 dan halaman produk ke bingkai yang lebih lebar, dan foto bisa dibuka utuh, jadi seluruh bingkai harus bersih.
2. Tambahkan entri di `PRODUCTS` (`src/lib/products.ts`) di kelompok materialnya: `slug`, `image`, `family`, `brand` (hanya kalau label brand terlihat di foto, brand itu satu-satunya untuk materialnya, atau katalog brand itu sendiri menyebut produk ini, seperti portofolio Smartwood untuk pintu ukir di pintu masuk SAJIWA; buktinya dicatat di komentar atas `products.ts`), dan `position` kalau potongan 4:5 perlu digeser.
3. Tambahkan teksnya (`name`, `text`, `alt`) di urutan yang sama di `products.items` kedua kamus, dan foto tambahannya di `GALLERY` (`src/lib/products.ts`) dengan `galleryAlt` di kamus.

Kolom opsional per produk di kamus, blok di halaman hanya tampil kalau diisi:

- `story`: teks lengkap, satu string per paragraf. Tanpa `story`, artikel hanya berisi deskripsi singkat.
- `specs`: `finish`, `size`, `variants`, `technical` (teks bebas, isi hanya dengan data dari SAJIWA atau yang terbaca di label produk pada foto).
- `audio`: path narasi "Dengarkan ceritanya" untuk bahasa itu, misalnya `/audio/id/water-heaters.mp3` (file di `public/`). Tanpa `audio`, browser membacakan teksnya.
- `galleryAlt`: teks alt foto tambahan; fotonya didaftarkan di `GALLERY` dalam `src/lib/products.ts`.

## Brand

Brand ditambah dan diubah di admin (menu Brand), tanpa deploy: teksnya hanya dari e-katalog brand itu sendiri, foto dan contoh material tanpa orang, e-katalog PDF paling besar 25 MB. Brand tanpa PDF tetap punya tombol minta e-katalog via WhatsApp.

Data brand bawaan (tampil kalau database tidak terbaca, dan menjadi isi awal database) ada di tiga tempat, semuanya urut dan bernama sama dengan `brandList.items` di kamus (id brand = nama huruf kecil dengan tanda hubung, `brandId()`):

- `brandList.items` (kedua kamus): `name`, `category`, dan teks dari e-katalog brand itu sendiri: `origin` (siapa dan di mana, hanya kalau tertulis), `about` (satu paragraf fakta, sekitar 70–110 kata; kalimat pertamanya harus bisa berdiri sendiri sebagai ringkasan brand karena `aboutLead()` di `src/lib/brands.ts` memakainya untuk meta description halaman brand, dan dua kalimat pertama untuk blok "The maker" di halaman produk; jangan menulis singkatan bertitik seperti "PT." di tengah kalimat), `collections` (nama seri, untuk brand tanpa swatch), `more` (isi katalog di luar swatch yang ditampilkan), `catalogues` (label PDF, urut sama dengan file-nya, kalau perlu label). Isi hanya dengan yang tertulis di katalog; sumbernya dicatat di `src/lib/brands.ts`.
- `src/lib/brands.ts` (`BRAND_ASSETS`): daftar PDF e-katalog, swatch (nama seperti tertulis di katalog), `family` (kelompok material, indeks `FAMILY_IDS`), dan `photo` (satu foto karya brand itu sendiri, opsional).
- File: swatch di `public/brands/swatches/<brand>/<nama>.webp`, e-katalog di `public/catalogues/<file>.pdf`.

Judul brand selalu ditulis sebagai teks, bukan logo (permintaan klien, Des 2026); logonya hanya tampil kecil di atas deskripsinya, dalam satu warna.

Untuk menambah brand bawaan:

1. Tambahkan `name` dan `category` di `brandList.items` kedua kamus (urutan ini dipakai di seluruh situs, termasuk indeks `brand` di `PRODUCTS` dan `PROJECTS`, jadi tambahkan di akhir), plus `origin`/`about`/`collections` dari e-katalognya, dan entri di `BRAND_ASSETS` (`src/lib/brands.ts`) dengan `family` dan, kalau ada, `photo`. Halaman `/<lang>/brands/<brand>` dan entri sitemap-nya dibuat dari `BRAND_ASSETS`.
2. E-katalog: PDF ke `public/catalogues/`, maksimal ±15 MB per file. File yang lebih besar disimpan ulang dengan foto 110–150 dpi, misalnya `gs -sDEVICE=pdfwrite -dPDFSETTINGS=/ebook -dColorImageResolution=150 -dDownsampleColorImages=true -o out.pdf in.pdf`, lalu dicek halamannya masih terbaca. Brand tanpa PDF tetap punya tombol minta e-katalog via WhatsApp.
3. Swatch (opsional): potongan persegi 160 px WebP dari halaman katalog (material saja, tanpa orang), dengan nama persis seperti di katalog, di `swatches` pada `BRAND_ASSETS`.

E-katalog yang ada di Drive "e-catalog" tetapi tidak dipasang: presentasi Astral (`ppt ASTRAL - updated August 2025.pptx`, 280 MB) dan profil perusahaan Madana (Word, 5 halaman; faktanya dipakai di teks brand). SKAYU tidak punya katalog sendiri; katalog Wepece diterbitkan SKAYU International.

## Proyek

Proyek yang sudah selesai disusun **per brand**, mengikuti folder Drive "Project Selesai" (satu folder per brand, di dalamnya satu folder per proyek). Proyek, urutannya per brand, foto, kalimat per brand, dan teks halamannya diatur di admin (menu Proyek dan Halaman Proyek, lihat "CMS (admin)"), tanpa deploy.

`/<lang>/projects`: hero, pembuka hitam dengan indeks brand (nomor, nama, material, jumlah proyek; tiap baris melompat ke babnya), lalu satu bab per brand (`page/ProjectsBrands.tsx`, id `brand-<brand>`, urutan sama dengan `brandList.items`), bergantian putih dan hitam; dengan lima brand bab terakhir putih, jadi tidak bersambung dengan footer yang hitam. Tiap bab dibuka sama (nomor dan jumlah proyek, nama brand besar, materialnya, kalimat brand, tautan ke halaman brand `/<lang>/brands/<brand>`), lalu proyeknya dalam tata letak sendiri yang dipilih di `LAYOUTS` (`src/app/[lang]/projects/page.tsx`): `feature` (proyek utama lebar, sisanya sebaris di bawahnya), `tower` (proyek utama tinggi, sisanya bertingkat di sampingnya), `mosaic` (proyek utama di samping grid), `split` (proyek utama di samping tumpukan dua), `ledger` (baris ringkas dengan foto kecil dan kapasitas; untuk banyak proyek kecil seperti Daalderop). Brand baru dari admin mendapat tata letak bergiliran (`NEXT_LAYOUTS`). Foto brand yang tidak masuk folder proyek mana pun (misalnya foto lepas di folder Astral) tampil di akhir babnya sebagai "Karya lain yang sudah selesai" (Halaman Proyek di admin), tanpa nama atau lokasi; fotonya bisa dibuka besar tetapi bukan tautan. Di desktop, rel di tepi kiri (`page/ChapterRail.tsx`) menandai brand yang sedang dilihat. Seluruh kartu adalah tautan ke halaman proyek, yang dibuka dari atas; kartu proyek yang punya video memutar loop-nya saat kursor di atasnya (hanya perangkat dengan pointer halus; video baru diunduh saat itu).

`/<lang>/projects/<slug>` (`page/ProjectDetail.tsx`) disusun seperti artikel di satu latar putih: breadcrumb (Proyek / brand), judul di tengah dan cakupan pekerjaannya, sampul besar (dua foto tegak berdampingan kalau sampulnya tegak), deskripsi dan fakta (brand, material, lokasi dan kapasitas kalau ada), foto lain dalam baris yang tingginya disamakan, brand di balik proyek (dengan tautan ke halaman brandnya dan "Material yang dipakai" kalau ada), lalu proyek lain dari brand yang sama. Setiap foto bisa dibuka besar (`page/Lightbox.tsx`). Proyek yang punya video (dan tidak dimatikan di admin) membuka sampulnya dengan loop tanpa suara di samping foto tegak pertamanya (`page/LoopVideo.tsx`): diputar hanya selama terlihat, berhenti di luar layar, punya tombol jeda, dan di reduced motion hanya menampilkan poster; ponsel memuat versi 576×720. Halaman proyek punya metadata sendiri (sampul sebagai gambar share), data terstruktur schema.org `CreativeWork` (halaman daftar: `CollectionPage` dengan `ItemList`), masuk sitemap, dan slug yang tidak dikenal mendapat 404 sungguhan (`src/proxy.ts`). Bagian Projects di halaman utama menampilkan proyek yang ditandai Tampil di Beranda, masing-masing dengan tautan ke halamannya.

Proyek baru dibuat di admin. Pilih foto tanpa orang (termasuk pantulan dan orang kecil di kejauhan), utamakan yang rapi dan sudah selesai; isi hanya fakta yang diketahui (tanpa tahun, luas, arsitek, atau lokasi yang tidak pasti). Video baru belum bisa diunggah dari admin: jalankan langkah 3 di bawah, tambahkan slug-nya di `PROJECT_VIDEOS` (`shared/catalogue.ts`) dan `video: true` di `PROJECTS`, lalu deploy website dan admin.

Langkah di bawah hanya untuk konten bawaan (`PROJECTS` di `src/lib/projects.ts`), yang tampil kalau database tidak terbaca dan menjadi isi awal database:

1. Pilih foto tanpa orang (termasuk pantulan dan orang kecil di kejauhan), utamakan yang rapi dan sudah selesai (bukan foto pemasangan). Aslinya ke `assets-src/fullres/projects__<brand>__<slug>__<n>__<file>`, versi web ke `public/home/projects/<slug>/<n>.webp` (n mulai 1, foto 1 adalah sampul), sisi terpanjang 2000px, WebP kualitas 80, lalu `npm run images`.
2. Tambahkan entri di `PROJECTS`: `slug` (jangan diubah setelah dibagikan), `brands` (indeks `brandList.items`; brand pertama yang memimpin), `photos: shots("<slug>", <jumlah>)` dengan `object-position` per foto kalau potongannya perlu digeser, `place` dan `capacity` hanya kalau tertulis di nama folder, `products` (slug katalog) hanya kalau foto memperlihatkan label brand pada produk itu, `cover` kalau bab brand lain sebaiknya memakai foto lain, dan `featured` untuk halaman utama. Urutan di `PROJECTS` adalah urutan di bab brandnya; proyek pertama tampil sebagai proyek utama.
3. Video (opsional): pilih klip yang stabil dan tanpa orang, simpan aslinya ke `assets-src/videos/projects__<brand>__<slug>__<file>`, lalu jalankan `scripts/encode-loop.sh <klip> <slug> <mulai> <durasi> <kecepatan> <posisi-vertikal>` (klip diputar maju lalu mundur supaya loop tanpa lompatan, dipotong 4:5, AV1 + H.264, desktop 864×1080 dan ponsel 576×720, ditulis bersama `loop-poster.jpg` ke `public/home/projects/<slug>/`), lalu set `video: true`. Target ukuran: desktop ≤ 2 MB, ponsel ≤ 1 MB.
4. Foto dengan orang boleh dipakai setelah orangnya dihapus dengan Codex (perintah di komentar `src/lib/projects.ts`); bandingkan hasilnya dengan aslinya dan tolak yang terlihat diedit. Catat foto yang diedit di komentar itu.
5. Tambahkan teksnya di `projects.items.<slug>` kedua kamus: `name`, `scope` (cakupan singkat, misalnya "Inti lift berlapis batu menyala"), `text` (deskripsi faktual dari foto dan nama folder: tanpa tahun, luas, arsitek, atau lokasi yang tidak tertulis), dan `alts` (urutan sama dengan foto). Brand baru juga perlu kalimat di `projects.brands`.

## Moodboard

Tamu menyimpan produk dari halaman produk (dan kartu "lainnya") ke moodboard. Daftarnya disimpan di browser tamu (`localStorage`, `src/lib/moodboard.ts`, tersinkron antar-tab); belum ada backend data tamu. Begitu ada yang tersimpan, muncul tombol kaca gelap melayang dengan jumlahnya (pojok kanan bawah di desktop, di atas tombol Book a Visit di HP; tidak tampil di halaman moodboard sendiri), yang membuka `/<lang>/moodboard` (`components/moodboard/`): kartu produk dengan tombol hapus (bisa diurungkan), kosongkan moodboard, dan "Kirim moodboard via WhatsApp", yang membuka WhatsApp dengan daftar nama produk dan link halamannya. Halaman ini `noindex` dan tidak masuk sitemap. Tombol simpan siap pakai untuk kartu lain: `components/moodboard/SaveToggle.tsx`.

## Events & Activity

Event diumumkan di Luma, lalu dicatat di situs. `/<lang>/events` berisi hero, papan pengumuman (tab Mendatang/Lampau dengan jumlahnya, filter jenis yang baru muncul kalau satu tab punya minimal empat acara dengan lebih dari satu jenis, dan kartu poster 4:5, empat per baris dari 1280px, yang seluruhnya bisa diklik; tab Mendatang yang kosong menampilkan ajakan mengikuti @bysajiwa), kolase dokumentasi dua belas foto dari acara lampau (`page/EventCollage.tsx`, foto bisa dibuka besar di `page/Lightbox.tsx`, lightbox yang sama dengan galeri produk dan proyek), lalu pita putih "jadwal baru diumumkan di Instagram". Halaman tiap acara, `/<lang>/events/<slug>`, mengikuti proporsi halaman event Luma (kolom ±56rem, huruf sans): poster dan penyelenggara di kiri; judul, tanggal, lokasi, panel Registration, "About the event" (pembuka, agenda dari data sesi, lalu bagian tambahan), dan Lokasi dengan peta datar situs (`home/location`, tanpa embed Google) di kanan; di ponsel satu kolom dengan judul paling atas. Latarnya gradasi yang bergerak pelan dengan grain halus (`page/EventBackdrop.tsx`, CSS saja, diam saat reduced motion), diwarnai dari warna kunci poster (`c` di `image-manifest.json`, dihitung `npm run images`), diredam supaya teks putih tetap lolos AA. Acara yang sudah lewat menampilkan "Acara ini sudah selesai" dan galeri fotonya; acara mendatang punya tombol "Tambah ke Google Calendar". Halaman acara punya metadata sendiri (poster sebagai gambar share), data terstruktur schema.org `Event`, dan masuk sitemap.

Mendatang atau lampau dihitung dari jam akhir acara: saat halaman dibuka, lalu dicek ulang dengan jam pengunjung di browser (`page/useNow.ts`), jadi acara yang selesai pindah ke Lampau dengan sendirinya. Acara ditambah dan diubah di admin (lihat "CMS (admin)"), tanpa deploy.

Langkah di bawah hanya untuk konten bawaan, yang tampil kalau database tidak terbaca dan menjadi isi awal database:

1. Poster 4:5 (1080 × 1350, ukuran feed Instagram) ke `public/home/events/<slug>.webp`. Foto dokumentasi (boleh ada orang, pilih yang rapi: tidak sedang berkedip, mengunyah, atau main HP) ke `public/home/events/<slug>-<n>.webp`, sisi terpanjang 2000px, WebP kualitas 80; aslinya ke `assets-src/fullres/events__<slug>__<n>__<file>`. Lalu `npm run images`.
2. Tambahkan entri di `EVENTS` (`src/lib/events.ts`): `slug` (jangan diubah setelah dibagikan), `type` (`talk`, `workshop`, `exhibition`, `tour`), `startsAt`/`endsAt` dalam ISO 8601 dengan zona (`2026-10-23T13:30:00+07:00`; `dateOnly: true` kalau jamnya tidak diumumkan), `venue` (nama, alamat, kota, link Maps), `poster`, `sessions` (nama, jam, `offline`/`online`/`hybrid`, pembicara), `speakers`, `hosts`, `lumaUrl` atau `registrationUrl` (tanpa keduanya pendaftaran lewat WhatsApp), `registration` (`soon` kalau pendaftaran belum dibuka: panel hanya menulis "Pendaftaran segera dibuka" tanpa tombol; `open`, `full`, `closed`), dan `gallery` setelah acaranya selesai. Bentuknya mengikuti objek event di API Luma (`start_at`, `end_at`, `timezone`, `cover_url`, `url`), supaya nanti bisa diisi otomatis dari Luma atau CMS.
3. Tambahkan teksnya di `events.items.<slug>` kedua kamus: `title`, `summary` (kartu, share, hasil pencarian), `about` (paragraf pembuka), `sections` (bagian lain "About", misalnya info praktis: `title` dengan `text` dan/atau `list`; agenda tidak perlu ditulis, diambil dari `sessions`), `posterAlt`, dan `galleryAlt` (urutan sama dengan `gallery`). Isi hanya dengan fakta dari SAJIWA atau penyelenggara.

### Acara contoh untuk pitch klien

Empat acara mendatang di `EXAMPLE_EVENTS` (`src/lib/events.ts`, masing-masing bertanda `example: true`) adalah karangan, supaya tab Mendatang punya isi saat situs dipresentasikan ke klien: `material-talk-natural-stone` (19 Des 2026), `material-palette-workshop` (23 Jan 2027), `architects-open-house` (20 Feb 2027), dan pameran `surfaces-in-light` (20 Mar 2027). Keempatnya ikut build produksi dan tampil juga di section Events & Activity beranda. **Sebelum situs diluncurkan ke publik, ganti dengan acara sungguhan atau turunkan di admin** (Events, lalu Turunkan): halamannya lalu 404 dan kartunya hilang. `SHOW_EXAMPLE_EVENTS` di `src/lib/events.ts` hanya mengatur isi bawaan, yaitu yang dipindahkan `npm run seed` dan yang tampil kalau database belum pernah terbaca; set juga ke `false` saat itu.

Pengamannya selama masih tampil: `registration: "soon"` ("Pendaftaran segera dibuka", tanpa tombol daftar atau WhatsApp), tidak ada pembicara atau mitra dari luar, halaman acaranya `noindex` dan tanpa data terstruktur `Event`, dan tidak masuk sitemap (`sitemap.ts` melewati acara bertanda Contoh). Kalau pengunjung melewati tanggalnya, acara contoh pindah ke tab Lampau seperti acara lain, jadi jangan dibiarkan lewat 19 Desember 2026.

Posternya: visual hitam-putih tanpa teks dari model gambar (Codex CLI), lalu teksnya diset dengan font situs (Newsreader, Nunito Sans) di halaman HTML 1080 × 1350 dan dipotret dengan Chrome headless, supaya ejaannya pasti benar. Aslinya di `assets-src/fullres/events__<slug>__poster.png` (jadi) dan `events__<slug>__poster__codex-visual.png` (visual tanpa teks). Teks poster mulai di bawah pojok kiri atas, karena kartu menaruh ubin tanggal di sana.

## CMS (admin)

Dashboard admin ada di folder `admin/` (Worker `sajiwa-admin`, dibangun dari admin Kadanglabo). Cara menjalankan dan
aturannya ada di `admin/README.md`. Sudah ada: login, pengguna, foto, brand, material, acara (Events), proyek, lowongan (Careers), serta
Pengaturan Halaman Brand & Material, Events, Proyek, dan Careers, dengan alur Draft → Publish → Turunkan → Trash dan checklist dua bahasa.

Website membaca konten yang tayang langsung dari database CMS (`src/lib/cms/`), jadi Publish dan Turunkan terlihat tanpa
build ulang. Yang memakainya: Brand & Material, halaman brand, detail material, moodboard, Events, detail acara,
Proyek, detail proyek, Careers, bagian brand, acara, dan proyek di Beranda, `sitemap.xml`, dan penentu 404 di `src/proxy.ts`.

- **Cache.** Setiap kunjungan membaca satu nilai kecil, `meta.version`, yang berganti setiap Publish atau Turunkan. Isi
  lengkapnya disimpan di cache Cloudflare per versi. Kalau bentuk `Snapshot` berubah, naikkan `FORMAT` di `read.ts`.
- **Kalau database sedang tidak menjawab**, website memakai konten terakhir yang pernah dibaca, atau konten bawaan
  (`src/lib/events.ts`, `src/lib/careers.ts`, `src/lib/projects.ts`, `src/lib/brands.ts`, `src/lib/products.ts`, dan kamus) kalau belum pernah ada, dan mencatatnya di log Worker
  (`CMS: database not readable`). Mengubah berkas itu tidak mengubah konten yang tayang dari CMS.
- **Preview.** Link `?preview=<token>` dari admin menampilkan draft selama 1 jam, `noindex`, tanpa cache. Hanya link seperti
  itu yang boleh tampil di dalam bingkai situs lain, dan hanya di alamat admin: `https://admin.sajiwa.co.id` dan
  `https://sajiwa-admin.hello-aaf.workers.dev`, atau hanya `CMS_ADMIN_ORIGIN` kalau diisi saat build. `npm run dev` juga
  mengizinkan `http://localhost:5174`.
- **Foto dan PDF CMS** (`/media/*`) disajikan `worker.mjs` langsung dari bucket R2; saat `npm run dev` oleh `src/app/media`.
- **Lokal.** `npm run dev` membaca database dan bucket yang sama dengan admin lokal (`.wrangler/state`).
- **Data awal.** `npm run seed` di folder `admin/` mengisi database kosong dengan konten bawaan.
  `npm run seed -- --reset` mengosongkan konten lokal dulu (tidak bisa untuk Cloudflare).

## Karier

`/<lang>/careers` (`src/app/[lang]/careers/page.tsx`) masih kerangka untuk ditinjau klien (Des 2026). Urutan ceritanya mengikuti custompedia.agency/careers, tampilannya bahasa Sajiwa, putih dan hitam berselang-seling: hero (`PageHero`, tombolnya turun ke `#posisi`), visi dan misi (putih, `page/CareersIntro.tsx`: visi bahasa Inggris sebagai judul di kedua bahasa, makna strategisnya sebagai pembuka, misi 1–4 berjajar, lalu misi ke-5 tentang tim ditonjolkan sendiri), core values IDEAS (hitam, `page/CareersValues.tsx`: huruf I-D-E-A-S besar di kiri, nama nilai dengan nama dalam bahasa lainnya, indikator perilaku, dan kompetensinya; baris di garis baca menyala, yang lain meredup), benefit (putih, `page/CareersBenefits.tsx`, foto dalam bingkai miring SAJIWA dari `home/Values.frames.ts`; slot ini untuk foto tim nanti), proses rekrutmen (hitam, `page/CareersProcess.tsx`, garis yang tumbuh mengikuti scroll, vertikal di bawah 1024px), lalu posisi terbuka dan lamaran terbuka (putih, `page/CareersOpenings.tsx`). Visi, misi, core values, indikator perilaku, dan core competency diambil dari "Visi, Misi & Core Values - SAJIWA GALLERY.pdf" (Ikigai Consulting, hlm. 1–8; dokumennya menyebut visi dan nilai sebagai rekomendasi); indikator perilaku dan definisi kompetensi versi Inggris diterjemahkan dari versi Indonesianya. Setiap posisi menampilkan kompetensi utamanya (`competencies` di `ROLES`, nama dalam bahasa Inggris seperti di dokumen). Dokumen desainnya di `docs/superpowers/specs/2026-12-18-careers-design.md`.

1. Posisi ada di `ROLES` (`src/lib/careers.ts`), teksnya di `pages.careers.roles.<slug>` kedua kamus. Kelima posisi sekarang contoh (`example: true`, berlabel "Contoh"); ganti dengan posisi nyata, atau kosongkan `ROLES` untuk menampilkan "Belum ada posisi yang dibuka". Setiap posisi adalah `<details>` dengan anchor `#posisi-<slug>`: link itu membuka posisinya, dan membuka posisi menulis anchor-nya ke address bar, jadi bisa dibagikan.
2. Cara melamar belum dipilih klien, jadi ketiganya dibuat: WhatsApp (nomor showroom, pesan berisi nama posisi), email, dan Google Form. Hapus yang tidak dipakai dari `APPLY_CHANNELS`; yang pertama menjadi tombol utama. `CAREERS_EMAIL` masih placeholder, dan selama `APPLY_FORM_URL` kosong tombol formulir tampil nonaktif ("Formulir segera tersedia").
3. Benefit masih contoh: `BENEFITS_EXAMPLE` menampilkan catatan kecil di bawah daftarnya; matikan setelah isinya dikonfirmasi pemilik.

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

Satu layar hitam tanpa header dan footer (`src/components/page/NotFound.tsx`): logogram, "404", satu kalimat, dan tombol kembali ke beranda, dalam bahasa Inggris. `src/app/global-not-found.tsx` menyajikannya untuk URL yang tidak cocok dengan rute mana pun (fitur `experimental.globalNotFound` di `next.config.ts`, karena root layout ada di bawah `[lang]`); slug produk, proyek, acara, dan id brand yang tidak dikenal diarahkan ke sana oleh `src/proxy.ts` supaya statusnya benar-benar 404. `src/app/[lang]/not-found.tsx` memakai komponen yang sama untuk `notFound()` yang dipanggil di dalam halaman.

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
| Build variables | `NEXT_PUBLIC_SITE_URL` (alamat situs yang live, tanpa `/` di akhir); `NEXT_PUBLIC_WHATSAPP_NUMBER` opsional (default `6281125263333`, nomor SAJIWA 0811-2526-3333; teks nomor di footer ada di `PHONE_DISPLAY`, `src/lib/contact.ts`) |

Versi Node untuk build dikunci di `.node-version`. Entri Worker adalah `worker.mjs`: Worker OpenNext ditambah foto CMS (`/media/*`) dan jawaban byte range (206) untuk file `.mp4`, karena aset statis Workers selalu mengirim file utuh (200) dan Safari/iOS tidak memutar video tanpa 206. Karena itu `run_worker_first` di `wrangler.jsonc` berisi `/home/*.mp4`; video baru di luar `public/home/` perlu ditambahkan ke pola itu.

Untuk mengetes sebelum produksi, `npx opennextjs-cloudflare upload` mengunggah versi baru tanpa menggantikan produksi dan memberi URL preview; setelah dicek, `npx wrangler versions deploy <version-id>@100%`. URL preview membaca database CMS yang asli, dan log Worker tidak mencatat kunjungan ke URL itu. `npm run cf:preview` menjalankan build yang sama di komputer dengan database lokal. Deploy manual dari komputer tetap bisa: `npm run cf:deploy` (perlu `npx wrangler login` ke akun yang sama). Rollback: Workers & Pages > `sajiwa-web` > Deployments, pilih versi sebelumnya > Rollback, atau `npx wrangler rollback`.

- Jangan set `NEXT_DIST_DIR` saat build Cloudflare: OpenNext membaca folder `.next`.
- `NEXT_PUBLIC_SITE_URL` dan `NEXT_PUBLIC_WHATSAPP_NUMBER` dibaca saat **build**, jadi set di tempat build dijalankan (`.env.local` atau variabel CI), bukan sebagai variabel Worker.
- Build menampilkan dua peringatan dari OpenNext (dukungan `proxy.ts` masih eksperimental, Cache Components belum didukung penuh). Halaman yang membaca CMS dibuat lengkap setiap kali dibuka dan sudah diuji di Worker dengan kedua hal itu, tetapi cek lagi saat menaikkan versi `@opennextjs/cloudflare` atau Next.js.
