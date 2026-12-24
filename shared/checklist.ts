import {
  competencyKeys,
  LANGS,
  SPEC_KEYS,
  type BrandContent,
  type CareersPage,
  type EventContent,
  type EventsPage,
  type Lang,
  type MaterialContent,
  type MaterialsPage,
  type ProjectContent,
  type ProjectsPage,
  type RoleContent,
  type SpecKey,
  type TitledText,
  type Tx,
} from './content'

/*
 * What still stops Publish: the same list in the dashboard (live, as the user types) and in the Worker (the real
 * check). A draft may be saved incomplete; to go live every editorial text needs both languages. Each issue names
 * its field as a dot path ("title", "poster.alt", "sessions.0") that the editor marks with data-field, and the
 * languages still empty ([] when the issue is not about a language).
 */

export interface Issue {
  field: string
  label: string
  langs: Lang[]
  /** the whole row, when "<label>: ID belum diisi" does not say it */
  text?: string
}

const emptyIn = (t: Tx | undefined): Lang[] => LANGS.filter((l) => !t?.[l]?.trim())
const langNames = (langs: Lang[]) => langs.map((l) => l.toUpperCase()).join(' & ')

function collect() {
  const out: Issue[] = []
  /** a text both languages need */
  const text = (field: string, label: string, t: Tx | undefined) => {
    const langs = emptyIn(t)
    if (langs.length) out.push({ field, label, langs })
  }
  /** anything else that must hold; `label` says what is wrong */
  const need = (field: string, label: string, ok: unknown) => {
    if (!ok) out.push({ field, label, langs: [] })
  }
  /** a list of title + text items, at least one */
  const titled = (field: string, label: string, items: TitledText[]) => {
    need(field, `${label}: belum ada isinya`, items.length)
    items.forEach((it, i) => {
      text(`${field}.${i}.title`, `${label} ${i + 1}: judul`, it.title)
      text(`${field}.${i}.text`, `${label} ${i + 1}: isi`, it.text)
    })
  }
  /** a text that may stay empty, but not in one language only */
  const both = (field: string, label: string, t: Tx) => {
    if (emptyIn(t).length === 1) text(field, label, t)
  }
  /** a template that must hold `tag`, which the website fills in with `what` */
  const tag = (field: string, label: string, t: Tx, tag: string, what: string) => {
    const langs = LANGS.filter((l) => t[l].trim() && !t[l].includes(tag))
    if (langs.length) out.push({ field, label, langs, text: `${label} ${langNames(langs)}: tulis ${tag} di tempat ${what}` })
  }
  return { out, text, both, need, titled, tag }
}

/** "Judul: EN belum diisi", "Ringkasan: ID & EN belum diisi", "Poster belum dipilih". */
export const issueText = (i: Issue) => i.text ?? (i.langs.length ? `${i.label}: ${langNames(i.langs)} belum diisi` : i.label)

/** The Worker's refusal: the first three, then how many more. */
export const issuesMessage = (issues: Issue[]) =>
  `Lengkapi dulu: ${issues.slice(0, 3).map(issueText).join('; ')}${issues.length > 3 ? ` dan ${issues.length - 3} lainnya` : ''}.`

export function eventIssues(e: EventContent): Issue[] {
  const c = collect()
  c.text('title', 'Judul', e.title)
  c.text('summary', 'Ringkasan', e.summary)
  c.text('about', 'Tentang acara', e.about)
  e.sections.forEach((s, i) => {
    c.text(`sections.${i}.title`, `Bagian ${i + 1}: judul`, s.title)
    const langs = LANGS.filter((l) => !s.text[l].trim() && !s.list[l].trim())
    if (langs.length) c.out.push({ field: `sections.${i}.text`, label: `Bagian ${i + 1}: paragraf atau daftar`, langs })
  })
  c.need('endsAt', 'Waktu selesai lebih awal dari waktu mulai', !e.endsAt || e.endsAt >= e.startsAt)
  c.need('venue', 'Tempat: nama, alamat, dan kota belum lengkap', e.venue.name.trim() && e.venue.address.trim() && e.venue.city.trim())
  c.need('poster', 'Poster belum dipilih', e.poster.id)
  c.text('poster.alt', 'Teks alternatif poster', e.poster.alt)
  e.gallery.forEach((p, i) => c.text(`gallery.${i}.alt`, `Foto dokumentasi ${i + 1}: teks alternatif`, p.alt))
  e.sessions.forEach((s, i) => {
    c.need(`sessions.${i}`, `Sesi ${i + 1}: nama belum diisi`, s.name.trim())
    c.need(`sessions.${i}`, `Sesi ${i + 1}: jam selesai lebih awal dari jam mulai`, s.endsAt > s.startsAt)
  })
  c.need('hosts', 'Penyelenggara belum diisi', e.hosts.length)
  e.hosts.forEach((h, i) => c.need(`hosts.${i}`, `Penyelenggara ${i + 1}: nama belum diisi`, h.name.trim()))
  return c.out
}

/** `careers` is the live careers page (null until it is first published): it defines departments and competencies. */
export function roleIssues(r: RoleContent, careers: CareersPage | null): Issue[] {
  const c = collect()
  c.text('title', 'Nama posisi', r.title)
  c.text('summary', 'Ringkasan', r.summary)
  c.text('duties', 'Tanggung jawab', r.duties)
  c.text('qualifications', 'Kualifikasi', r.qualifications)
  c.need('location', 'Lokasi belum diisi', r.location.trim())
  if (!careers) {
    c.need('department', 'Halaman Careers belum pernah di-publish: publish dulu supaya departemen dan kompetensinya tampil', false)
    return c.out
  }
  const known = new Set(competencyKeys(careers))
  c.need('department', r.department ? 'Departemen ini belum di-publish di Halaman Careers' : 'Departemen belum dipilih', r.department && careers.departments.some((d) => d.key === r.department))
  c.need('competencies', 'Kompetensi belum dipilih', r.competencies.length)
  c.need('competencies', 'Ada kompetensi yang belum di-publish di Halaman Careers', r.competencies.every((k) => known.has(k)))
  return c.out
}

export function careersPageIssues(p: CareersPage): Issue[] {
  const c = collect()
  c.text('meta.title', 'SEO: judul halaman', p.meta.title)
  c.text('meta.description', 'SEO: deskripsi', p.meta.description)
  c.text('hero.kicker', 'Hero: label kecil', p.hero.kicker)
  c.text('hero.title', 'Hero: judul', p.hero.title)
  c.text('hero.description', 'Hero: deskripsi', p.hero.description)
  c.text('hero.cta', 'Hero: teks tombol', p.hero.cta)
  c.need('hero.photo', 'Hero: foto belum dipilih', p.hero.photo.id)
  c.text('hero.photo.alt', 'Hero: teks alternatif foto', p.hero.photo.alt)

  c.text('intro.kicker', 'Visi & Misi: label kecil', p.intro.kicker)
  c.text('intro.title', 'Visi & Misi: judul', p.intro.title)
  c.text('intro.lead', 'Visi', p.intro.lead)
  c.text('intro.text', 'Makna nama', p.intro.text)
  c.text('intro.missionLabel', 'Label daftar misi', p.intro.missionLabel)
  c.titled('intro.missions', 'Misi', p.intro.missions)
  c.text('intro.teamLabel', 'Label misi tim', p.intro.teamLabel)
  c.text('intro.teamNote', 'Catatan misi tim', p.intro.teamNote)

  c.text('values.kicker', 'Nilai IDEAS: label kecil', p.values.kicker)
  c.text('values.title', 'Nilai IDEAS: judul', p.values.title)
  c.text('values.lead', 'Nilai IDEAS: paragraf pembuka', p.values.lead)
  c.need('values.items', 'Nilai IDEAS: belum ada nilai', p.values.items.length)
  p.values.items.forEach((v, i) => {
    c.need(`values.items.${i}.letter`, `Nilai ${i + 1}: huruf belum diisi`, v.letter.trim())
    c.text(`values.items.${i}.title`, `Nilai ${i + 1}: nama`, v.title)
    c.text(`values.items.${i}.behaviours`, `Nilai ${i + 1}: perilaku`, v.behaviours)
    c.need(`values.items.${i}.competencies`, `Nilai ${i + 1}: belum ada kompetensi`, v.competencies.length)
    v.competencies.forEach((k, j) => {
      c.need(`values.items.${i}.competencies.${j}`, `Nilai ${i + 1}, kompetensi ${j + 1}: nama belum diisi`, k.name.trim())
      c.need(`values.items.${i}.competencies.${j}.key`, `Nilai ${i + 1}, kompetensi ${j + 1}: kunci belum ada (simpan halaman dulu)`, k.key)
      c.text(`values.items.${i}.competencies.${j}.text`, `Nilai ${i + 1}, kompetensi ${j + 1}: definisi`, k.text)
    })
  })

  c.text('benefits.kicker', 'Benefit: label kecil', p.benefits.kicker)
  c.text('benefits.title', 'Benefit: judul', p.benefits.title)
  c.text('benefits.lead', 'Benefit: paragraf pembuka', p.benefits.lead)
  c.need('benefits.photo', 'Benefit: foto belum dipilih', p.benefits.photo.id)
  c.text('benefits.photo.alt', 'Benefit: teks alternatif foto', p.benefits.photo.alt)
  c.titled('benefits.items', 'Benefit', p.benefits.items)
  if (p.benefits.example) c.text('benefits.note', 'Benefit: catatan contoh', p.benefits.note)

  c.text('process.kicker', 'Proses rekrutmen: label kecil', p.process.kicker)
  c.text('process.title', 'Proses rekrutmen: judul', p.process.title)
  c.text('process.lead', 'Proses rekrutmen: paragraf pembuka', p.process.lead)
  c.titled('process.steps', 'Langkah', p.process.steps)

  c.text('openings.kicker', 'Daftar lowongan: label kecil', p.openings.kicker)
  c.text('openings.title', 'Daftar lowongan: judul', p.openings.title)
  c.text('openings.lead', 'Daftar lowongan: paragraf pembuka', p.openings.lead)
  c.text('openings.empty.title', 'Saat tidak ada lowongan: judul', p.openings.empty.title)
  c.text('openings.empty.text', 'Saat tidak ada lowongan: teks', p.openings.empty.text)

  c.text('open.title', 'Lamaran terbuka: judul', p.open.title)
  c.text('open.text', 'Lamaran terbuka: teks', p.open.text)
  c.text('open.message', 'Lamaran terbuka: pesan', p.open.message)
  c.text('open.subject', 'Lamaran terbuka: subjek email', p.open.subject)

  c.need('departments', 'Departemen: belum ada', p.departments.length)
  p.departments.forEach((d, i) => {
    c.text(`departments.${i}.label`, `Departemen ${i + 1}`, d.label)
    c.need(`departments.${i}.key`, `Departemen ${i + 1}: kunci belum ada (simpan halaman dulu)`, d.key)
  })

  c.need('apply.channels', 'Cara melamar: aktifkan minimal satu', p.apply.channels.length)
  if (p.apply.channels.includes('email')) c.need('apply.email', 'Email lamaran belum diisi', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.apply.email))
  c.text('apply.message', 'Pesan lamaran', p.apply.message)
  c.tag('apply.message', 'Pesan lamaran', p.apply.message, '{role}', 'nama posisi')
  c.text('apply.subject', 'Subjek email lamaran', p.apply.subject)
  c.tag('apply.subject', 'Subjek email lamaran', p.apply.subject, '{role}', 'nama posisi')
  return c.out
}

export function eventsPageIssues(p: EventsPage): Issue[] {
  const c = collect()
  c.text('meta.title', 'SEO: judul halaman', p.meta.title)
  c.text('meta.description', 'SEO: deskripsi', p.meta.description)
  c.text('hero.kicker', 'Hero: label kecil', p.hero.kicker)
  c.text('hero.title', 'Hero: judul', p.hero.title)
  c.text('hero.description', 'Hero: deskripsi', p.hero.description)
  c.need('hero.photo', 'Hero: foto belum dipilih', p.hero.photo.id)
  c.text('hero.photo.alt', 'Hero: teks alternatif foto', p.hero.photo.alt)
  c.text('board.kicker', 'Papan acara: label kecil', p.board.kicker)
  c.text('board.title', 'Papan acara: judul', p.board.title)
  c.text('board.empty', 'Papan acara: teks saat kosong', p.board.empty)
  c.text('board.emptyNote', 'Papan acara: catatan saat kosong', p.board.emptyNote)
  c.text('docs.kicker', 'Dokumentasi: label kecil', p.docs.kicker)
  c.text('docs.title', 'Dokumentasi: judul', p.docs.title)
  c.text('follow.kicker', 'Ajakan follow: label kecil', p.follow.kicker)
  c.text('follow.heading', 'Ajakan follow: judul', p.follow.heading)
  c.text('follow.message', 'Ajakan follow: pesan WhatsApp', p.follow.message)
  c.text('home.title', 'Beranda: judul bagian acara', p.home.title)
  c.text('home.description', 'Beranda: deskripsi bagian acara', p.home.description)
  return c.out
}

/** `brands` are the slugs of the brands that are live. */
export function projectIssues(p: ProjectContent, brands: readonly string[]): Issue[] {
  const c = collect()
  c.text('title', 'Nama proyek', p.title)
  c.need('brands', 'Brand belum dipilih', p.brands.length)
  c.need('brands', 'Ada brand yang tidak tayang: publish dulu brand-nya, atau lepaskan', p.brands.every((b) => brands.includes(b)))
  c.text('scope', 'Pekerjaan', p.scope)
  c.text('text', 'Deskripsi', p.text)
  c.both('spec', 'Spesifikasi', p.spec)
  c.need('photos', 'Foto belum ada: tambahkan minimal satu', p.photos.length)
  if (p.photos.length) c.text('photos.0.alt', 'Foto sampul: teks alternatif', p.photos[0].alt)
  return c.out
}

/** `names`: how to call each brand (by slug) in the list. */
export function projectsPageIssues(p: ProjectsPage, names: Record<string, string> = {}): Issue[] {
  const c = collect()
  c.text('meta.title', 'SEO: judul halaman', p.meta.title)
  c.text('meta.description', 'SEO: deskripsi', p.meta.description)
  c.text('hero.kicker', 'Hero: label kecil', p.hero.kicker)
  c.text('hero.title', 'Hero: judul', p.hero.title)
  c.text('hero.description', 'Hero: deskripsi', p.hero.description)
  c.need('hero.photo', 'Hero: foto belum dipilih', p.hero.photo.id)
  c.text('hero.photo.alt', 'Hero: teks alternatif foto', p.hero.photo.alt)
  c.text('opening.kicker', 'Pembuka: label kecil', p.opening.kicker)
  c.text('opening.title', 'Pembuka: judul', p.opening.title)
  c.text('opening.text', 'Pembuka: paragraf', p.opening.text)
  for (const [b, part] of Object.entries(p.brands)) c.both(`brands.${b}.line`, `${names[b] ?? b}: kalimat pembuka`, part.line)
  if (Object.values(p.brands).some((part) => part.more.length)) c.text('moreLabel', 'Label foto karya lain', p.moreLabel)
  c.text('home.title', 'Beranda: judul bagian proyek', p.home.title)
  c.text('home.stat', 'Beranda: teks setelah jumlah proyek', p.home.stat)
  c.text('home.cta', 'Beranda: teks tombol', p.home.cta)
  c.text('home.itemCta', 'Beranda: teks link per proyek', p.home.itemCta)
  return c.out
}

/** What a brand and a material share: a group that is live on the Brands & Materials page (`page`, null until its first Publish). */
function groupIssue(c: ReturnType<typeof collect>, group: string, page: MaterialsPage | null) {
  if (!page) return c.need('group', 'Halaman Brand & Material belum pernah di-publish: publish dulu supaya kelompok materialnya tampil', false)
  c.need('group', group ? 'Kelompok material ini belum di-publish di Halaman Brand & Material' : 'Kelompok material belum dipilih', group && page.groups.some((g) => g.key === group))
}

export function brandIssues(b: BrandContent, page: MaterialsPage | null): Issue[] {
  const c = collect()
  c.need('name', 'Nama brand belum diisi', b.name.trim())
  groupIssue(c, b.group, page)
  c.text('category', 'Kategori', b.category)
  c.text('about', 'Penjelasan', b.about)
  c.both('origin', 'Asal', b.origin)
  c.both('collections', 'Seri', b.collections)
  c.need('photo', 'Foto brand belum dipilih', b.photo.id)
  c.both('photo.alt', 'Teks alternatif foto brand', b.photo.alt)
  b.swatches.forEach((s, i) => c.text(`swatches.${i}.alt`, `Contoh material ${i + 1}: nama`, s.alt))
  c.both('more', 'Catatan contoh material', b.more)
  b.catalogues.forEach((k, i) => {
    c.need(`catalogues.${i}`, `E-katalog ${i + 1}: file belum diunggah`, k.file)
    if (b.catalogues.length > 1) c.text(`catalogues.${i}.label`, `E-katalog ${i + 1}: nama`, k.label)
    else c.both(`catalogues.${i}.label`, 'Nama e-katalog', k.label)
  })
  return c.out
}

export const SPEC_LABEL: Record<SpecKey, string> = { finish: 'Finishing', size: 'Ukuran', variants: 'Varian', technical: 'Teknis' }

/** `page`: the live Brands & Materials page; `brands`: the slugs of the brands that are live. */
export function materialIssues(m: MaterialContent, page: MaterialsPage | null, brands: readonly string[]): Issue[] {
  const c = collect()
  c.text('title', 'Nama material', m.title)
  c.need('brand', 'Brand yang dipilih tidak tayang: publish dulu brand-nya, atau pilih yang lain', !m.brand || brands.includes(m.brand))
  groupIssue(c, m.group, page)
  c.text('text', 'Deskripsi singkat', m.text)
  c.both('story', 'Cerita lengkap', m.story)
  for (const k of SPEC_KEYS) c.both(`specs.${k}`, SPEC_LABEL[k], m.specs[k])
  c.need('photos', 'Foto belum ada: tambahkan minimal satu', m.photos.length)
  if (m.photos.length) c.text('photos.0.alt', 'Foto sampul: teks alternatif', m.photos[0].alt)
  return c.out
}

export function materialsPageIssues(p: MaterialsPage): Issue[] {
  const c = collect()
  c.text('meta.title', 'SEO: judul halaman', p.meta.title)
  c.text('meta.description', 'SEO: deskripsi', p.meta.description)
  c.text('title', 'Judul', p.title)
  c.text('text', 'Paragraf pembuka', p.text)
  c.text('closing.title', 'Penutup: judul', p.closing.title)
  c.text('closing.text', 'Penutup: teks', p.closing.text)
  c.text('closing.cta', 'Penutup: teks tombol', p.closing.cta)
  c.need('groups', 'Kelompok material: belum ada', p.groups.length)
  p.groups.forEach((g, i) => {
    c.text(`groups.${i}.label`, `Kelompok material ${i + 1}`, g.label)
    c.need(`groups.${i}.key`, `Kelompok material ${i + 1}: kunci belum ada (simpan halaman dulu)`, g.key)
  })
  c.text('onRequest', 'Teks saat belum ada spesifikasi', p.onRequest)
  c.text('messages.catalogue', 'Pesan minta e-katalog', p.messages.catalogue)
  const message = (key: 'product' | 'sample' | 'visit' | 'brand' | 'brandCatalogue', label: string, tag: string, what: string) => {
    c.text(`messages.${key}`, label, p.messages[key])
    c.tag(`messages.${key}`, label, p.messages[key], tag, what)
  }
  message('product', 'Pesan tanya material', '{product}', 'nama material')
  message('sample', 'Pesan minta sampel', '{product}', 'nama material')
  message('visit', 'Pesan jadwalkan kunjungan', '{product}', 'nama material')
  message('brand', 'Pesan tanya brand', '{brand}', 'nama brand')
  message('brandCatalogue', 'Pesan minta e-katalog brand', '{brand}', 'nama brand')
  c.text('home.title', 'Beranda: judul bagian brand', p.home.title)
  c.text('home.stat', 'Beranda: teks setelah jumlah brand', p.home.stat)
  c.text('home.cta', 'Beranda: teks tombol', p.home.cta)
  c.text('home.itemCta', 'Beranda: teks link per brand', p.home.itemCta)
  return c.out
}
