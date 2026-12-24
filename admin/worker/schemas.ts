import { z } from 'zod'
import {
  ABOUT_AUDIENCES,
  ABOUT_BUILDING,
  ABOUT_PURPOSES,
  APPLY_CHANNELS,
  ARRANGEMENTS,
  DATE_ISO,
  EVENT_FORMATS,
  EVENT_TYPES,
  JOB_TYPES,
  MAP_PLACES,
  MAX_STOPS,
  MAX_VALUES,
  REGISTRATIONS,
  SPEC_KEYS,
  validDate,
  validWibIso,
  WIB_ISO,
  type AboutPage,
  type BrandContent,
  type CareersPage,
  type EventContent,
  type EventsPage,
  type HomePage,
  type MaterialContent,
  type MaterialsPage,
  type ProjectContent,
  type ProjectsPage,
  type RoleContent,
  type SiteSettings,
} from '../../shared/content'

/*
 * What the Worker accepts as a draft. A draft may be incomplete (empty texts, no poster yet): saving never blocks on
 * that, only Publish does (shared/checklist.ts). These schemas guard the shape, the lengths and the formats. They
 * live here and not in shared/ because the admin's Workers Build installs only admin/node_modules (zod).
 */

const str = (max: number) => z.string().max(max)
const tx = (max: number) => z.object({ en: str(max), id: str(max) })
const long = tx(8000)
/** '' or a web address */
const url = z.string().max(500).regex(/^(https?:\/\/\S+)?$/, 'Link harus diawali https://')
const mediaId = z.string().regex(/^([a-z0-9-]{1,80})?$/)
const focus = z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) })
const photo = z.object({ id: mediaId, alt: tx(300) })
const framed = z.object({ id: mediaId, alt: tx(300), focus })
const wib = z
  .string()
  .regex(WIB_ISO, 'Tanggal dan jam belum lengkap.')
  .refine(validWibIso, 'Tanggal atau jam tidak valid (tanggal atau jam itu tidak ada di kalender).')
const name = str(120).regex(/\S/, 'Nama tidak boleh kosong.')
const key = z.string().max(60).regex(/^([a-z0-9]+(-[a-z0-9]+)*)?$/, 'Kunci tidak valid.')
const titled = z.object({ title: tx(200), text: tx(1200) })
const unique = (keys: string[]) => {
  const filled = keys.filter(Boolean)
  return new Set(filled).size === filled.length
}

export const slug = z
  .string()
  .min(1, 'Alamat halaman masih kosong: isi judulnya dulu.')
  .max(100)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Alamat halaman hanya boleh huruf kecil, angka, dan tanda minus.')

export const eventContent: z.ZodType<EventContent> = z.object({
  slug,
  type: z.enum(EVENT_TYPES),
  example: z.boolean(),
  startsAt: wib,
  endsAt: z.union([z.literal(''), wib]),
  dateOnly: z.boolean(),
  venue: z.object({ name: str(120), address: str(200), city: str(120), mapsUrl: url }),
  title: tx(160),
  summary: tx(400),
  about: long,
  sections: z.array(z.object({ title: tx(160), text: long, list: long })).max(12),
  poster: framed,
  gallery: z.array(photo).max(60),
  sessions: z.array(z.object({ name: str(160), startsAt: wib, endsAt: wib, format: z.enum(EVENT_FORMATS), speakers: z.array(name).max(20) })).max(12),
  speakers: z.array(name).max(20),
  hosts: z.array(z.object({ name: str(120), instagram: url, url })).max(10),
  registration: z.enum(REGISTRATIONS),
  lumaUrl: url,
  registrationUrl: url,
})

export const roleContent: z.ZodType<RoleContent> = z.object({
  slug,
  department: key,
  type: z.enum(JOB_TYPES),
  arrangement: z.enum(ARRANGEMENTS),
  location: str(120),
  posted: z.string().regex(DATE_ISO, 'Tanggal posting belum diisi.').refine(validDate, 'Tanggal posting tidak valid (tanggal itu tidak ada di kalender).'),
  competencies: z.array(key.min(1)).max(8).refine(unique, 'Kompetensi dipilih dua kali.'),
  example: z.boolean(),
  title: tx(160),
  summary: tx(600),
  duties: long,
  qualifications: long,
})

/** a brand's or a material's address, as another record names it */
const ref = slug
export const projectContent: z.ZodType<ProjectContent> = z.object({
  slug,
  brands: z.array(ref).max(12, 'Paling banyak 12 brand per proyek.').refine(unique, 'Brand dipilih dua kali.'),
  title: tx(120),
  scope: tx(160),
  text: tx(1200),
  spec: tx(300),
  place: str(120),
  capacity: z.number('Kapasitas harus berupa angka.').int('Kapasitas: angka bulat.').min(0).max(9999, 'Kapasitas paling besar 9999 liter.'),
  products: z.array(ref).max(12, 'Paling banyak 12 material per proyek.').refine(unique, 'Material dipilih dua kali.'),
  photos: z.array(framed.refine((p) => p.id, 'Ada foto yang kosong.')).max(60, 'Paling banyak 60 foto per proyek.').refine((list) => unique(list.map((p) => p.id)), 'Ada foto yang dobel.'),
  covers: z.record(ref, mediaId),
  featured: z.boolean(),
  video: z.boolean(),
  videoBeside: mediaId,
})
const ids = z.array(z.number().int().positive()).max(500).refine((list) => new Set(list).size === list.length, 'Ada yang dobel di urutan ini.')
export const projectOrder = z.object({ brand: ref, ids })
export const catalogueOrder = z.object({ ids })

const distinctPhotos = (list: { id: string }[]) => unique(list.map((p) => p.id))
export const brandContent: z.ZodType<BrandContent> = z.object({
  slug,
  name: str(60),
  group: key,
  category: tx(80),
  origin: tx(120),
  about: tx(2000),
  collections: tx(400),
  more: tx(300),
  logo: photo,
  photo: framed,
  swatches: z.array(photo.refine((p) => p.id, 'Ada foto yang kosong.')).max(40, 'Paling banyak 40 contoh material.').refine(distinctPhotos, 'Ada contoh material yang dobel.'),
  catalogues: z.array(z.object({ file: mediaId, name: str(200), label: tx(80) })).max(6, 'Paling banyak 6 e-katalog.'),
})

export const materialContent: z.ZodType<MaterialContent> = z.object({
  slug,
  brand: z.union([z.literal(''), ref]),
  group: key,
  title: tx(120),
  text: tx(600),
  story: long,
  specs: z.object(Object.fromEntries(SPEC_KEYS.map((k) => [k, tx(400)])) as Record<(typeof SPEC_KEYS)[number], ReturnType<typeof tx>>),
  photos: z.array(framed.refine((p) => p.id, 'Ada foto yang kosong.')).max(20, 'Paling banyak 20 foto per material.').refine(distinctPhotos, 'Ada foto yang dobel.'),
})

export const careersPage: z.ZodType<CareersPage> = z
  .object({
    meta: z.object({ title: tx(120), description: tx(300) }),
    hero: z.object({ kicker: tx(80), title: tx(160), description: tx(400), cta: tx(60), photo: framed }),
    intro: z.object({ kicker: tx(80), title: tx(200), lead: tx(600), text: tx(1200), missionLabel: tx(80), missions: z.array(titled).max(10), teamLabel: tx(120), teamNote: tx(200) }),
    values: z.object({
      kicker: tx(80),
      title: tx(200),
      lead: tx(600),
      items: z.array(z.object({ letter: str(3), title: tx(160), behaviours: long, competencies: z.array(z.object({ key, name: str(80), text: tx(400) })).max(6) })).max(10),
    }),
    benefits: z.object({ kicker: tx(80), title: tx(200), lead: tx(600), photo: framed, items: z.array(titled).max(16), note: tx(300), example: z.boolean() }),
    process: z.object({ kicker: tx(80), title: tx(200), lead: tx(600), steps: z.array(titled).max(10) }),
    openings: z.object({ kicker: tx(80), title: tx(200), lead: tx(600), empty: titled }),
    open: z.object({ title: tx(160), text: tx(600), message: tx(400), subject: tx(160) }),
    departments: z.array(z.object({ key, label: tx(80) })).max(20),
    apply: z.object({
      channels: z.array(z.enum(APPLY_CHANNELS)).max(3),
      whatsapp: z.string().regex(/^(\d{8,15})?$/, 'Nomor WhatsApp: angka saja, diawali kode negara (62…).'),
      email: z.string().max(200).regex(/^([^\s@]+@[^\s@]+\.[^\s@]+)?$/, 'Email lamaran tidak valid.'),
      formUrl: url,
      message: tx(400),
      subject: tx(160),
    }),
  })
  .superRefine((p, ctx) => {
    if (!unique(p.departments.map((d) => d.key))) ctx.addIssue({ code: 'custom', path: ['departments'], message: 'Ada kunci departemen yang dobel.' })
    if (!unique(p.values.items.flatMap((v) => v.competencies.map((c) => c.key)))) ctx.addIssue({ code: 'custom', path: ['values'], message: 'Ada kunci kompetensi yang dobel.' })
    if (!unique(p.apply.channels)) ctx.addIssue({ code: 'custom', path: ['apply', 'channels'], message: 'Cara melamar dipilih dua kali.' })
  })

export const eventsPage: z.ZodType<EventsPage> = z.object({
  meta: z.object({ title: tx(120), description: tx(300) }),
  hero: z.object({ kicker: tx(80), title: tx(160), description: tx(400), photo: framed }),
  board: z.object({ kicker: tx(80), title: tx(160), empty: tx(200), emptyNote: tx(300) }),
  docs: z.object({ kicker: tx(80), title: tx(160) }),
  follow: z.object({ kicker: tx(80), heading: tx(200), message: tx(400) }),
  home: z.object({ title: tx(200), description: tx(1200) }),
})

const brandPart = z.object({ line: tx(400), more: z.array(photo.refine((p) => p.id, 'Ada foto yang kosong.')).max(24, 'Paling banyak 24 foto per brand.') })
export const projectsPage: z.ZodType<ProjectsPage> = z.object({
  meta: z.object({ title: tx(120), description: tx(300) }),
  hero: z.object({ kicker: tx(80), title: tx(160), description: tx(400), photo: framed }),
  opening: z.object({ kicker: tx(80), title: tx(160), text: tx(600) }),
  moreLabel: tx(80),
  brands: z.record(ref, brandPart),
  home: z.object({ title: tx(80), stat: tx(80), cta: tx(60), itemCta: tx(60) }),
})

export const materialsPage: z.ZodType<MaterialsPage> = z
  .object({
    meta: z.object({ title: tx(120), description: tx(300) }),
    title: tx(80),
    text: tx(600),
    closing: z.object({ title: tx(160), text: tx(600), cta: tx(60) }),
    groups: z.array(z.object({ key, label: tx(80) })).max(20),
    onRequest: tx(400),
    messages: z.object({ catalogue: tx(400), product: tx(400), sample: tx(400), visit: tx(400), brand: tx(400), brandCatalogue: tx(400) }),
    home: z.object({ title: tx(80), stat: tx(80), cta: tx(60), itemCta: tx(60) }),
  })
  .superRefine((p, ctx) => {
    if (!unique(p.groups.map((g) => g.key))) ctx.addIssue({ code: 'custom', path: ['groups'], message: 'Ada kunci kelompok material yang dobel.' })
  })

export const homePage: z.ZodType<HomePage> = z.object({
  meta: z.object({ title: tx(120), description: tx(300) }),
  hero: z.object({ title: tx(80) }),
  intro: z.object({
    kicker: tx(80),
    heading1: tx(240),
    heading2: tx(240),
    cta2: tx(60),
    heading3: tx(80),
    paragraph: tx(600),
    cta: tx(60),
    tall1: photo,
    square1: photo,
    tall2: photo,
    square2: photo,
  }),
  around: z.object({ kicker: tx(80), heading: tx(160), description: tx(600), directions: tx(60), siteLabel: tx(60), places: z.array(str(60)).length(MAP_PLACES) }),
  values: z.object({ tag: tx(80), huge: tx(16), description: tx(400), cta: tx(60), items: z.array(titled).max(MAX_VALUES, `Paling banyak ${MAX_VALUES} nilai.`), wide: framed, tall: framed }),
  walkthrough: z.object({ heading: tx(80), stops: z.array(z.object({ label: tx(60), photo: framed })).max(MAX_STOPS, `Paling banyak ${MAX_STOPS} ruangan.`) }),
})

const labelled = z.object({ label: tx(80), text: tx(600) })
export const aboutPage: z.ZodType<AboutPage> = z.object({
  meta: z.object({ title: tx(120), description: tx(300) }),
  hero: z.object({ kicker: tx(80), title: tx(160), description: tx(400), photo: framed }),
  intro: z.object({
    kicker: tx(80),
    title: tx(80),
    lead: tx(600),
    text: tx(600),
    name: z.object({ label: tx(80), glossSa: tx(20), glossJiwa: tx(20), meaning: tx(160), text: tx(600) }),
    letter: labelled,
    mark: labelled,
  }),
  story: z.object({ kicker: tx(80), title: tx(160), statement: tx(600), body: tx(2400), portrait: framed, square: framed }),
  purpose: z.object({ kicker: tx(80), title: tx(160), intro: tx(600), items: z.array(z.object({ title: tx(24), text: tx(400) })).length(ABOUT_PURPOSES) }),
  audience: z.object({ kicker: tx(80), title: tx(160), intro: tx(600), items: z.array(z.object({ name: tx(60), text: tx(400), photo: framed })).length(ABOUT_AUDIENCES) }),
  building: z.object({ kicker: tx(80), title: tx(160), statement: tx(600), text: tx(600), photos: z.array(framed).length(ABOUT_BUILDING) }),
  closing: z.object({ kicker: tx(80), title: tx(160), text: tx(600), cta: tx(60), next: tx(60), nextPhoto: framed }),
})

export const siteSettings: z.ZodType<SiteSettings> = z.object({
  contact: z.object({
    whatsapp: z.string().max(30).regex(/^(\+?\d[\d\s()-]*)?$/, 'Nomor WhatsApp hanya boleh angka, spasi, dan tanda minus, misalnya +62 811-2526-3333.'),
    instagram: z.string().regex(/^[\w.]{0,30}$/, 'Akun Instagram: tulis nama akunnya saja, tanpa @ dan tanpa link.'),
    maps: url,
    street: str(160),
    city: str(80),
    region: str(80),
  }),
  nav: z.object({ home: tx(30), about: tx(30), materials: tx(30), projects: tx(30), events: tx(30), careers: tx(30) }),
  footer: z.object({ heading: tx(200), visit: tx(40), address: tx(200), contact: tx(40), follow: tx(40), rights: tx(80), photo: framed }),
  booking: z.object({ label: tx(30), message: tx(400) }),
})
