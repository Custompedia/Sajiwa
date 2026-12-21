# Halaman Karier: desain

Tanggal: 18 Des 2026. Status: disetujui, kerangka untuk ditinjau klien.

## Tujuan

Halaman `/<lang>/careers` sebagai kerangka. Urutan ceritanya diambil dari custompedia.agency/careers (alasan bergabung, cara kerja, nilai, proses, posisi, ajakan), tapi tampilannya memakai bahasa visual Sajiwa: hitam-putih berselang-seling, judul serif dengan satu kata miring, teks sans kecil, kicker terracotta, satu gagasan per section. Setiap section memakai pola tata letak yang belum dipakai di halaman lain.

## Keputusan

- Cara melamar: ketiganya dibuat (WhatsApp, email, Google Form), diatur dari `APPLY_CHANNELS` di `src/lib/careers.ts`. Klien memilih nanti. Email `careers@sajiwa.co.id` dan link Google Form masih placeholder; tombol form tampil nonaktif selama link-nya kosong.
- Posisi: lima posisi contoh (`example: true`), ditandai "Contoh" di halaman.
- Benefit: isi contoh, dengan catatan kecil "masih contoh" yang dikendalikan `BENEFITS_EXAMPLE`.
- Foto: foto showroom tanpa orang. Slotnya bisa diganti foto tim nanti.
- Proses: lima langkah, termasuk "±2 minggu".
- Satu halaman. Posisi dibuka dengan `<details>` (tanpa JS) dan punya anchor `#posisi-<slug>` yang bisa dibagikan. Tidak ada halaman detail per posisi, filter, atau pagination.

## Susunan

| # | Section | Latar | Komponen | Pola |
|---|---|---|---|---|
| 1 | Hero | foto | `PageHero` | sama dengan halaman lain, tombol turun ke posisi |
| 2 | Visi & misi | putih | `CareersIntro` | visi sebagai judul, misi 1–4 berjajar, misi ke-5 (tim) ditonjolkan |
| 3 | Core values IDEAS | hitam | `CareersValues` | huruf I-D-E-A-S besar di kiri, indikator perilaku dan kompetensi; baris aktif menyala, lainnya meredup |
| 4 | Yang Anda dapatkan | putih | `CareersBenefits` | foto dalam bingkai miring SAJIWA + benefit bernomor |
| 5 | Proses rekrutmen | hitam | `CareersProcess` | timeline 5 langkah, garis tumbuh mengikuti scroll |
| 6 | Posisi terbuka | putih | `CareersOpenings` | baris accordion + kotak lamaran terbuka |

Menu dan footer mendapat "Karier / Careers"; `PAGES` mendapat `careers` (sitemap, hreflang).

## Data

- `src/lib/careers.ts`: `ROLES` (slug, departemen, tipe, pengaturan kerja, tanggal, `example`), `APPLY_CHANNELS`, `CAREERS_EMAIL`, `APPLY_FORM_URL`, pembuat link lamaran.
- Teks di `pages.careers` pada kedua kamus, teks posisi di `pages.careers.roles.<slug>`.
- Revisi 21 Des 2026: visi, misi, core values IDEAS, indikator perilaku, dan core competency mengikuti "Visi, Misi & Core Values - SAJIWA GALLERY.pdf" hlm. 1–8. Tiap posisi punya `competencies` (kompetensi utama).

## Gerak

Memakai kit About (`AboutMotion`: kicker, judul per baris, garis, rise, foto settle, drift). Gerak baru hanya dua, keduanya transform/opacity: peredupan baris nilai (ScrollTrigger toggle) dan garis proses (scaleX/scaleY scrub). Reduced motion: semuanya tampil penuh tanpa gerak.
