# Admin CMS Sajiwa, Plan 3: website membaca CMS, plus data awal

> Pelaksana: subagent-driven. Pemilik repo commit dan push sendiri: tidak ada agent yang menjalankan `git add`, `commit`, atau `push`.

**Tujuan:** Publish di admin langsung terlihat di website tanpa build ulang. Setelah seed, tampilan website sama seperti sebelum CMS.

**Spec:** `docs/superpowers/specs/2026-12-21-admin-cms-design.md` ("Website membaca CMS", "Data awal", "Pengujian").

## Hasil uji risiko (24 Des 2026)

Halaman percobaan di OpenNext 1.20.19 + Next 16.4.6, dijalankan di workerd lokal, lalu dihapus:

- Halaman dengan `await connection()` dirender per kunjungan, streaming selesai benar (HTML dan RSC), 25–60 ms.
- `getCloudflareContext({ async: true })` memberi D1 di halaman **dan** di `src/proxy.ts`. `caches.default` ada di keduanya.
- Slug yang tidak ada saat build tetap terbuka; `proxy.ts` tetap bisa memberi 404 sungguhan.
- `headers()` di `next.config.ts` mendukung `has`/`missing` query `preview` di OpenNext.
- OpenNext masih mencetak peringatan "Cache Components are not fully supported"; yang dipakai di sini sudah diuji di atas.

## Keputusan

1. **Satu bentuk data.** Website memakai tipe `shared/content.ts` untuk semua sumber. `src/lib/cms/builtin.ts` mengubah data bawaan (`events.ts`, `careers.ts`, kamus) ke bentuk itu; dipakai sebagai fallback **dan** sebagai sumber seed, jadi keduanya tidak bisa berbeda.
2. **Foto bawaan** memakai path sebagai id (`"/home/events/x.webp"`); foto CMS memakai media id. `photoSrc()` mengubah keduanya menjadi `PhotoSrc` untuk `<Img>`.
3. **Teks di komponen tetap lewat bentuk kamus.** Isi CMS ditimpakan ke `t.pages.careers` / `t.pages.events` / `t.homeEvents`, label antarmuka tetap dari kamus. Komponen hampir tidak berubah.
4. **Events, detail acara, Careers**: `await connection()` di tingkat halaman dan `export const instant = false`, sehingga HTML datang utuh tanpa kedipan. **Beranda** tetap statis; hanya bagian acaranya di dalam `<Suspense>`.
5. **Cache:** `meta.version` dibaca tiap kunjungan; salinan JSON disimpan di `caches.default` dengan kunci versi + nomor format, plus memo per isolate. Hanya kolom `published` dari baris `state='published'`; urutan dihitung dari JSON `published`, bukan kolom tabel.
6. **Fallback:** binding tidak ada, D1 error, atau lebih dari 4 detik → data bawaan + `console.error`. Halaman yang belum pernah di-publish di CMS memakai versi bawaannya. Acara atau lowongan kosong di CMS berarti memang kosong.
7. **Preview:** `?preview=<token>` membaca tabel `previews`, tidak pernah masuk cache. Bingkai hanya diizinkan untuk URL ber-`preview`, dari `CMS_ADMIN_ORIGIN` (bawaan `https://admin.sajiwa.co.id`; `http://localhost:5174` saat dev).
8. **ID D1 di `wrangler.jsonc` masih sementara** sampai Plan 4. Jangan push sebelum itu.

## Berkas

| Berkas | Isi |
|---|---|
| `wrangler.jsonc` | binding `CONTENT_DB`, `MEDIA_DB`, `MEDIA` (sudah) |
| `src/lib/cms/types.ts` | `Snapshot`, tipe binding minimal |
| `src/lib/cms/builtin.ts` | data bawaan → `Snapshot` (murni, tanpa impor Next) |
| `src/lib/cms/read.ts` | baca D1 + cache + preview (murni, bisa diuji dengan TestD1) |
| `src/lib/cms/index.ts` | server-only: `getCms()`, `getPreview()`, pakai `getCloudflareContext` |
| `src/lib/cms/photo.ts` | `PhotoSrc`, `photoSrc()`, `photoPosition()` |
| `src/lib/cms/copy.ts` | menimpakan isi CMS ke bentuk kamus |
| `src/lib/events.ts`, `calendar.ts`, `careers.ts` | fungsi bekerja di atas `EventContent` / `RoleContent` |
| `src/components/page/PreviewBar.tsx` | penanda "Pratinjau draft" |
| `src/proxy.ts`, `src/app/sitemap.ts`, `next.config.ts`, `worker.mjs` | 404, sitemap, izin bingkai, `/media/*` |
| `admin/scripts/seed.mjs` | data awal |
| `admin/tests/test-website.mjs`, `admin/tests/test-seed.mjs` | uji otomatis |

## Kelompok tugas

- **A. Pembaca CMS** (types, builtin, read, index, photo, `Img`) + uji.
- **B. Halaman**: Events, detail acara, Careers, Beranda, copy, preview bar.
- **C. Tepi website**: proxy, sitemap, header bingkai, `/media/*`, dev (`initOpenNextCloudflareForDev`).
- **D. Seed** + uji.
- **E. Review** (spec lalu kualitas) dan perbaikan.
- **F. Cek akhir**: reset + seed lokal; bandingkan HTML dan screenshot "sebelum" vs "sesudah" (EN/ID, 1440/390); Publish, Turunkan, Preview dari admin; semua uji, build, tsc, lint.

## Aturan seed

- Menolak jalan kalau tabel `events`, `roles`, `pages`, atau `media` sudah berisi. `--reset` mengosongkannya dulu (berikut objek R2 dan `previews`), hanya lokal; `--reset --remote` ditolak. Akun (`AUTH_DB`) tidak pernah disentuh.
- Setiap dokumen harus lolos skema Zod admin dan checklist Publish sebelum apa pun ditulis.
- Foto: aturan ukuran sama dengan `admin/src/lib/image.ts` (640/960/1280/1920, tidak diperbesar).

## Catatan setelah review (24 Des 2026)

Ditemukan saat pemeriksaan dan sudah diperbaiki:

- **Halaman acara memberi 500 setelah tautannya di-prefetch** (hanya di Worker, tidak di `next start`). Penyebabnya
  `generateStaticParams` pada `/events/[slug]`; dihapus, dan alasannya ditulis di `page.tsx`. Jangan ditambahkan lagi
  tanpa mengulang urutan ini di `cf:preview`: buka halaman, prefetch, buka lagi.
- **Database tidak menjawab:** website memakai konten terakhir yang pernah dibaca (memori, lalu cache Cloudflare), baru
  konten bawaan. Isolate itu lalu tidak bertanya ke D1 selama 15 detik. Acara yang tidak dikenal mendapat 503 "coba
  lagi", bukan 404, supaya tidak hilang dari Google. Ini melengkapi spec, yang hanya menyebut konten bawaan.
- **Field baru di rilis berikutnya:** baris yang sudah tayang tidak punya field itu. `src/lib/cms/shape.ts` melengkapinya;
  baris yang tidak bisa ditampilkan dilewati dan dicatat di log.
- **Skrip data awal:** id foto acak per jalan, pembersihan menunggu unggahan yang masih berjalan, jawaban terakhir yang
  hilang dicek dulu sebelum menghapus apa pun, sisa pengisian yang terputus dibersihkan otomatis setelah 15 menit.
- Acara beberapa hari menampilkan tanggal pertama sampai terakhir; tab awal "Mendatang" saat belum ada acara sama sekali.

Dibiarkan, dengan sengaja:

- Tombol EN/ID di halaman Preview keluar dari draft. Bahasa preview dipilih dari admin.
- Preview kedaluwarsa dari acara yang belum pernah tayang menampilkan 404 biasa.
- Teks bagian acara di Beranda (Pengaturan Halaman Events) tidak punya preview; terlihat setelah Publish.

Belum diuji: `--remote` pada skrip data awal, waktu CPU di Cloudflare (Workers Free 10 ms per permintaan), dan
perbandingan dengan staging (tidak terjangkau saat pemeriksaan; acuannya build sebelum perubahan). Semuanya masuk Rencana 4.
