import { BRANDS, type Brand } from './catalogue'

/*
 * The CMS content as the dashboard writes it and the website reads it: events, roles, projects and the settings of
 * the Events, Careers and Projects pages. Plain types and small helpers, no dependencies: the admin Worker, the dashboard and (plan 3) the
 * website all import this file. Field names follow the website's dictionaries (pages.careers.*, pages.events.*,
 * homeEvents, events.items.<slug>) so the seed copies them 1:1. Interface labels stay in the dictionaries.
 */

export type Lang = 'en' | 'id'
/** One text in both languages. */
export type Tx = { en: string; id: string }
/** Where a record stands: Draft → Tayang (published) → Diturunkan (taken_down); Trash (trashed). */
export type RecordState = 'draft' | 'published' | 'taken_down' | 'trashed'

/** An uploaded image as the website needs it: size, dominant colour (`c`) and the widths in R2 (`s`). */
export interface MediaMeta {
  w: number
  h: number
  c: string
  s: number[]
}

/** Indonesian first: the order the dashboard asks for them and lists what is missing. */
export const LANGS: Lang[] = ['id', 'en']
export const tx = (en = '', id = ''): Tx => ({ en, id })

/* Text conventions (as in the dictionaries): paragraphs are separated by a blank line, list items are one per
 * line, and *word* is set in italics. */
export const paragraphs = (s: string) =>
  s
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
export const lines = (s: string) =>
  s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

/** "Bincang Material" -> "bincang-material" (addresses and keys). */
export const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '')

// --- photos -------------------------------------------------------------------------------------------------------

/** The spot of a photo that stays in view when the website crops it, in percent of its width and height. */
export type Focus = { x: number; y: number }
export const CENTER: Focus = { x: 50, y: 50 }
/** CSS object-position for a focus: { x: 44, y: 50 } -> "44% 50%". */
export const objectPosition = (f: Focus) => `${Math.round(f.x)}% ${Math.round(f.y)}%`
/** A library photo by its media id ('' = none yet), with its alt text in both languages. */
export interface Photo {
  id: string
  alt: Tx
}
/** A photo the website crops (poster 4:5, page heroes): with its focal point. */
export interface FramedPhoto extends Photo {
  focus: Focus
}
const framed = (focus: Focus = CENTER): FramedPhoto => ({ id: '', alt: tx(), focus: { ...focus } })

// --- time: always Asia/Jakarta (UTC+7, no daylight saving) ---------------------------------------------------------

export const TIMEZONE = 'Asia/Jakarta'
/** "2026-10-23T13:30:00+07:00" */
export const WIB_ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\+07:00$/
/** "2026-12-15" */
export const DATE_ISO = /^\d{4}-\d{2}-\d{2}$/
/** A real calendar day in "YYYY-MM-DD" (the shape alone lets 2026-02-30 through). */
export const validDate = (s: string) => {
  if (!DATE_ISO.test(s)) return false
  const [y, m, d] = s.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10) === s
}
/** A real day and clock time in WIB_ISO shape: no month 13, no February 30, no hour 25. */
export const validWibIso = (s: string) => {
  if (!WIB_ISO.test(s)) return false
  return validDate(s.slice(0, 10)) && Number(s.slice(11, 13)) < 24 && Number(s.slice(14, 16)) < 60
}
export const wibIso = (date: string, time = '00:00') => `${date}T${time}:00+07:00`
export const wibDate = (iso: string) => iso.slice(0, 10)
export const wibTime = (iso: string) => iso.slice(11, 16)
/** Today's date in Semarang. */
export const todayWib = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)

// --- events -------------------------------------------------------------------------------------------------------

export const EVENT_TYPES = ['talk', 'workshop', 'exhibition', 'tour'] as const
export type EventType = (typeof EVENT_TYPES)[number]
export const EVENT_FORMATS = ['offline', 'online', 'hybrid'] as const
export type EventFormat = (typeof EVENT_FORMATS)[number]
/** What the organiser says about registration. Whether the event is over comes from its end time. */
export const REGISTRATIONS = ['soon', 'open', 'full', 'closed'] as const
export type Registration = (typeof REGISTRATIONS)[number]

export interface Venue {
  name: string
  address: string
  city: string
  mapsUrl: string
}
export interface EventHost {
  name: string
  /** '' = none */
  instagram: string
  url: string
}
export interface EventSession {
  name: string
  startsAt: string
  endsAt: string
  format: EventFormat
  speakers: string[]
}
/** A further part of "About the event": paragraphs, a list (one item per line), or both. */
export interface EventSection {
  title: Tx
  text: Tx
  list: Tx
}

/** One event (src/lib/events.ts EventEntry + EventCopy, with the copy of both languages in the record). */
export interface EventContent {
  /** /<lang>/events/<slug>; fixed from the first Publish on */
  slug: string
  type: EventType
  /** a placeholder for a pitch: tagged "Contoh", kept out of search engines and the sitemap */
  example: boolean
  startsAt: string
  /** '' = no end time */
  endsAt: string
  /** the time was never announced: only the date is shown */
  dateOnly: boolean
  venue: Venue
  title: Tx
  /** one or two sentences: the card, the share preview, search results */
  summary: Tx
  /** the opening of "About the event", paragraphs */
  about: Tx
  sections: EventSection[]
  /** 4:5, cropped at its focus */
  poster: FramedPhoto
  /** documentation photos, added after the event */
  gallery: Photo[]
  sessions: EventSession[]
  /** the people leading an event without sessions */
  speakers: string[]
  hosts: EventHost[]
  registration: Registration
  lumaUrl: string
  /** a registration page outside Luma; without either link an open registration goes through WhatsApp */
  registrationUrl: string
}

export const SAJIWA_VENUE: Venue = {
  name: 'SAJIWA',
  address: 'Jalan Puri Arga Golf, BSB City, Semarang',
  city: 'BSB City, Semarang',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sajiwa+Gallery+BSB+City+Semarang',
}
export const SAJIWA_HOST: EventHost = { name: 'SAJIWA', instagram: 'https://www.instagram.com/bysajiwa/', url: '' }

export function blankEvent(): EventContent {
  return {
    slug: '',
    type: 'talk',
    example: false,
    startsAt: wibIso(todayWib(), '19:00'),
    endsAt: '',
    dateOnly: false,
    venue: { ...SAJIWA_VENUE },
    title: tx(),
    summary: tx(),
    about: tx(),
    sections: [],
    poster: framed(),
    gallery: [],
    sessions: [],
    speakers: [],
    hosts: [{ ...SAJIWA_HOST }],
    registration: 'soon',
    lumaUrl: '',
    registrationUrl: '',
  }
}

export const blankSession = (date: string): EventSession => ({ name: '', startsAt: wibIso(date, '10:00'), endsAt: wibIso(date, '12:00'), format: 'offline', speakers: [] })

// --- roles --------------------------------------------------------------------------------------------------------

export const JOB_TYPES = ['fullTime', 'partTime', 'internship'] as const
export type JobType = (typeof JOB_TYPES)[number]
/** "field": the showroom and visits to studios and sites */
export const ARRANGEMENTS = ['onsite', 'field', 'hybrid'] as const
export type Arrangement = (typeof ARRANGEMENTS)[number]
export const ROLE_LOCATION = 'BSB City, Semarang'

/** One open role (src/lib/careers.ts Role + pages.careers.roles.<slug>). */
export interface RoleContent {
  /** anchor on the careers page, #posisi-<slug>; fixed from the first Publish on */
  slug: string
  /** a key of CareersPage.departments */
  department: string
  type: JobType
  arrangement: Arrangement
  location: string
  /** YYYY-MM-DD, newest first on the page */
  posted: string
  /** keys of the competencies defined under the IDEAS values */
  competencies: string[]
  example: boolean
  title: Tx
  summary: Tx
  /** one per line (pages.careers.roles.<slug>.responsibilities) */
  duties: Tx
  /** one per line (…requirements) */
  qualifications: Tx
}

export function blankRole(): RoleContent {
  return {
    slug: '',
    department: '',
    type: 'fullTime',
    arrangement: 'onsite',
    location: ROLE_LOCATION,
    posted: todayWib(),
    competencies: [],
    example: false,
    title: tx(),
    summary: tx(),
    duties: tx(),
    qualifications: tx(),
  }
}

// --- projects -----------------------------------------------------------------------------------------------------

/** One finished project (src/lib/projects.ts Project + projects.items.<slug>). */
export interface ProjectContent {
  /** /<lang>/projects/<slug>; fixed from the first Publish on */
  slug: string
  /** every brand used in it, the leading one first */
  brands: Brand[]
  /** the project's name */
  title: Tx
  /** what the brand did there, a few words under the name */
  scope: Tx
  text: Tx
  /** what the brand supplied; empty in both languages = not shown */
  spec: Tx
  /** town or district; '' = not shown */
  place: string
  /** water heater size in litres (Daalderop); 0 = not shown */
  capacity: number
  /** catalogue pieces seen in the photos: slugs of MATERIALS */
  products: string[]
  /** the first is the cover; only its alt text is required */
  photos: FramedPhoto[]
  /** the photo (id) that stands for the project in another brand's chapter, instead of the cover */
  covers: Partial<Record<Brand, string>>
  /** in the project list of the home page */
  featured: boolean
  /** play the project's silent video, for the slugs in PROJECT_VIDEOS */
  video: boolean
  /** the photo (id) beside the video; '' = the first upright one */
  videoBeside: string
}

export function blankProject(): ProjectContent {
  return {
    slug: '',
    brands: [],
    title: tx(),
    scope: tx(),
    text: tx(),
    spec: tx(),
    place: '',
    capacity: 0,
    products: [],
    photos: [],
    covers: {},
    featured: false,
    video: false,
    videoBeside: '',
  }
}

/** Per brand, its projects in the order of its chapter, the largest first. */
export type ProjectOrder<K> = Partial<Record<Brand, K[]>>

/** A brand's projects in chapter order; ones the order does not name (new) come last, as they were. */
export function inBrandOrder<T extends { brands: readonly string[] }, K>(items: T[], brand: Brand, order: ProjectOrder<K>, keyOf: (item: T) => K): T[] {
  const place = new Map((order[brand] ?? []).map((k, i) => [k, i]))
  const rank = (item: T) => place.get(keyOf(item)) ?? Infinity
  return items.filter((p) => p.brands.includes(brand)).sort((a, b) => (rank(a) === rank(b) ? 0 : rank(a) - rank(b)))
}

/** Every project once, chapter by chapter: the order of the home page, the sitemap and the dashboard's list. */
export function inSiteOrder<T extends { brands: readonly string[] }, K>(items: T[], order: ProjectOrder<K>, keyOf: (item: T) => K): T[] {
  return [...new Set([...BRANDS.flatMap((b) => inBrandOrder(items, b, order, keyOf)), ...items])]
}

// --- page settings ------------------------------------------------------------------------------------------------

export interface TitledText {
  title: Tx
  text: Tx
}
/** A core competency: its name stays in English in both languages (as in SAJIWA's document); `text` defines it. */
export interface CompetencyDef {
  key: string
  name: string
  text: Tx
}
/** One IDEAS value. The website shows the title of the other language under it. */
export interface CoreValue {
  letter: string
  title: Tx
  /** one behaviour per line */
  behaviours: Tx
  competencies: CompetencyDef[]
}
export interface DepartmentDef {
  key: string
  label: Tx
}
export const APPLY_CHANNELS = ['whatsapp', 'email', 'form'] as const
export type ApplyChannel = (typeof APPLY_CHANNELS)[number]

/** Pengaturan Halaman Careers (pages.key = 'careers'). */
export interface CareersPage {
  meta: { title: Tx; description: Tx }
  hero: { kicker: Tx; title: Tx; description: Tx; cta: Tx; photo: FramedPhoto }
  /** Visi & Misi: lead = the vision, text = what the name means; the last mission is the team's */
  intro: { kicker: Tx; title: Tx; lead: Tx; text: Tx; missionLabel: Tx; missions: TitledText[]; teamLabel: Tx; teamNote: Tx }
  values: { kicker: Tx; title: Tx; lead: Tx; items: CoreValue[] }
  /** photo.alt = pages.careers.benefits.imageAlt; `note` shows only while `example` */
  benefits: { kicker: Tx; title: Tx; lead: Tx; photo: FramedPhoto; items: TitledText[]; note: Tx; example: boolean }
  process: { kicker: Tx; title: Tx; lead: Tx; steps: TitledText[] }
  openings: { kicker: Tx; title: Tx; lead: Tx; empty: TitledText }
  open: { title: Tx; text: Tx; message: Tx; subject: Tx }
  departments: DepartmentDef[]
  /** channels in button order (the first is the main one); whatsapp '' = the site's number; formUrl '' = "not yet" */
  apply: { channels: ApplyChannel[]; whatsapp: string; email: string; formUrl: string; message: Tx; subject: Tx }
}

/** Pengaturan Halaman Events (pages.key = 'events'); `home` is the events part of the home page. */
export interface EventsPage {
  meta: { title: Tx; description: Tx }
  hero: { kicker: Tx; title: Tx; description: Tx; photo: FramedPhoto }
  board: { kicker: Tx; title: Tx; empty: Tx; emptyNote: Tx }
  docs: { kicker: Tx; title: Tx }
  follow: { kicker: Tx; heading: Tx; message: Tx }
  home: { title: Tx; description: Tx }
}

/** Pengaturan Halaman Proyek (pages.key = 'projects'); `home` is the projects part of the home page. */
export interface ProjectsPage {
  meta: { title: Tx; description: Tx }
  hero: { kicker: Tx; title: Tx; description: Tx; photo: FramedPhoto }
  opening: { kicker: Tx; title: Tx; text: Tx }
  /** the label over the `more` photos of a brand */
  moreLabel: Tx
  /** per brand: a line on what its projects show, and photos of finished work that belongs to no project here */
  brands: Record<Brand, { line: Tx; more: Photo[] }>
  /** stat = the words after the number of projects; itemCta = the link under each project */
  home: { title: Tx; stat: Tx; cta: Tx; itemCta: Tx }
}

const titled = (): TitledText => ({ title: tx(), text: tx() })

export function blankCareersPage(): CareersPage {
  return {
    meta: { title: tx(), description: tx() },
    hero: { kicker: tx(), title: tx(), description: tx(), cta: tx(), photo: framed() },
    intro: { kicker: tx(), title: tx(), lead: tx(), text: tx(), missionLabel: tx(), missions: [], teamLabel: tx(), teamNote: tx() },
    values: { kicker: tx(), title: tx(), lead: tx(), items: [] },
    benefits: { kicker: tx(), title: tx(), lead: tx(), photo: framed(), items: [], note: tx(), example: false },
    process: { kicker: tx(), title: tx(), lead: tx(), steps: [] },
    openings: { kicker: tx(), title: tx(), lead: tx(), empty: titled() },
    open: { title: tx(), text: tx(), message: tx(), subject: tx() },
    departments: [],
    apply: { channels: [...APPLY_CHANNELS], whatsapp: '', email: '', formUrl: '', message: tx(), subject: tx() },
  }
}

export function blankEventsPage(): EventsPage {
  return {
    meta: { title: tx(), description: tx() },
    hero: { kicker: tx(), title: tx(), description: tx(), photo: framed() },
    board: { kicker: tx(), title: tx(), empty: tx(), emptyNote: tx() },
    docs: { kicker: tx(), title: tx() },
    follow: { kicker: tx(), heading: tx(), message: tx() },
    home: { title: tx(), description: tx() },
  }
}

export function blankProjectsPage(): ProjectsPage {
  return {
    meta: { title: tx(), description: tx() },
    hero: { kicker: tx(), title: tx(), description: tx(), photo: framed() },
    opening: { kicker: tx(), title: tx(), text: tx() },
    moreLabel: tx(),
    brands: Object.fromEntries(BRANDS.map((b) => [b, { line: tx(), more: [] }])) as unknown as ProjectsPage['brands'],
    home: { title: tx(), stat: tx(), cta: tx(), itemCta: tx() },
  }
}

/** Every competency key defined on the careers page. */
export const competencyKeys = (p: CareersPage) => p.values.items.flatMap((v) => v.competencies.map((c) => c.key)).filter(Boolean)

/**
 * Keys for new departments and competencies (key ''), from their English (else Indonesian) label or name, unique
 * within their list ("sales", "sales-2"). A key, once given, never changes: roles point at it.
 */
export function assignKeys(p: CareersPage): CareersPage {
  const maker = (taken: string[], fallback: string) => {
    const used = new Set(taken.filter(Boolean))
    return (text: string) => {
      // a label that slugifies to nothing ("???", empty) still gets a key: dept-1, dept-2, ...
      const base = slugify(text)
      let key = base
      if (base) {
        for (let n = 2; used.has(key); n++) key = `${base}-${n}`
      } else {
        let n = 1
        while (used.has(`${fallback}-${n}`)) n++
        key = `${fallback}-${n}`
      }
      used.add(key)
      return key
    }
  }
  const dept = maker(p.departments.map((d) => d.key), 'dept')
  const comp = maker(competencyKeys(p), 'comp')
  return {
    ...p,
    departments: p.departments.map((d) => (d.key ? d : { ...d, key: dept(d.label.en || d.label.id) })),
    values: {
      ...p.values,
      items: p.values.items.map((v) => ({ ...v, competencies: v.competencies.map((c) => (c.key ? c : { ...c, key: comp(c.name) })) })),
    },
  }
}
