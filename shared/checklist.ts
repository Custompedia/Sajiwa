import { BRAND_NAME, BRANDS, MATERIALS } from './catalogue'
import { competencyKeys, LANGS, type CareersPage, type EventContent, type EventsPage, type Lang, type ProjectContent, type ProjectsPage, type RoleContent, type TitledText, type Tx } from './content'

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
  /** a template that must name the role */
  const roleTag = (field: string, label: string, t: Tx) => {
    const langs = LANGS.filter((l) => t[l].trim() && !t[l].includes('{role}'))
    if (langs.length) out.push({ field, label, langs, text: `${label} ${langNames(langs)}: tulis {role} di tempat nama posisi` })
  }
  return { out, text, need, titled, roleTag }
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
  c.roleTag('apply.message', 'Pesan lamaran', p.apply.message)
  c.text('apply.subject', 'Subjek email lamaran', p.apply.subject)
  c.roleTag('apply.subject', 'Subjek email lamaran', p.apply.subject)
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

export function projectIssues(p: ProjectContent): Issue[] {
  const c = collect()
  c.text('title', 'Nama proyek', p.title)
  c.need('brands', 'Brand belum dipilih', p.brands.length)
  c.text('scope', 'Pekerjaan', p.scope)
  c.text('text', 'Deskripsi', p.text)
  // optional, but not in one language only
  if (emptyIn(p.spec).length === 1) c.text('spec', 'Spesifikasi', p.spec)
  const known = new Set(MATERIALS.map((m) => m.slug))
  c.need('products', 'Ada material yang sudah tidak ada di katalog', p.products.every((s) => known.has(s)))
  c.need('photos', 'Foto belum ada: tambahkan minimal satu', p.photos.length)
  if (p.photos.length) c.text('photos.0.alt', 'Foto sampul: teks alternatif', p.photos[0].alt)
  return c.out
}

export function projectsPageIssues(p: ProjectsPage): Issue[] {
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
  for (const b of BRANDS) c.text(`brands.${b}.line`, `${BRAND_NAME[b]}: kalimat pembuka`, p.brands[b].line)
  if (BRANDS.some((b) => p.brands[b].more.length)) c.text('moreLabel', 'Label foto karya lain', p.moreLabel)
  c.text('home.title', 'Beranda: judul bagian proyek', p.home.title)
  c.text('home.stat', 'Beranda: teks setelah jumlah proyek', p.home.stat)
  c.text('home.cta', 'Beranda: teks tombol', p.home.cta)
  c.text('home.itemCta', 'Beranda: teks link per proyek', p.home.itemCta)
  return c.out
}
