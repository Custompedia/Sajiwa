/*
 * The CMS content as the dashboard writes it and the website reads it: events, roles, projects, brands, materials, the
 * settings of every page, and the contact details, menu and footer they share. Plain types and small helpers, no dependencies: the admin Worker, the dashboard and (plan 3) the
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
  /** every brand used in it (BrandContent.slug), the leading one first */
  brands: string[]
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
  /** catalogue pieces seen in the photos (MaterialContent.slug) */
  products: string[]
  /** the first is the cover; only its alt text is required */
  photos: FramedPhoto[]
  /** the photo (id) that stands for the project in another brand's chapter, instead of the cover */
  covers: Record<string, string>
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
export type ProjectOrder<K> = Record<string, K[]>

/** `items` in the order of `keys`; ones it does not name (new) come last, as they were. */
export function inOrder<T, K>(items: T[], keys: readonly K[], keyOf: (item: T) => K): T[] {
  const place = new Map(keys.map((k, i) => [k, i]))
  const rank = (item: T) => place.get(keyOf(item)) ?? Infinity
  return [...items].sort((a, b) => (rank(a) === rank(b) ? 0 : rank(a) - rank(b)))
}

/** A brand's projects in chapter order. */
export const inBrandOrder = <T extends { brands: readonly string[] }, K>(items: T[], brand: string, order: ProjectOrder<K>, keyOf: (item: T) => K): T[] =>
  inOrder(items.filter((p) => p.brands.includes(brand)), order[brand] ?? [], keyOf)

/** Every project once, chapter by chapter (`brands` in site order): the order of the home page, the sitemap and the dashboard's list. */
export function inSiteOrder<T extends { brands: readonly string[] }, K>(items: T[], brands: readonly string[], order: ProjectOrder<K>, keyOf: (item: T) => K): T[] {
  return [...new Set([...brands.flatMap((b) => inBrandOrder(items, b, order, keyOf)), ...items])]
}

// --- brands and materials -----------------------------------------------------------------------------------------

/** An uploaded PDF: `file` is its id (served at /media/<id>.pdf), `name` the file name a visitor saves it under. */
export interface Catalogue {
  file: string
  name: string
  /** tells several apart; one alone needs none */
  label: Tx
}

/** One brand SAJIWA carries (src/lib/brands.ts + brandList.items). */
export interface BrandContent {
  /** /<lang>/brands/<slug>, and how projects and materials name it; fixed from the first Publish on */
  slug: string
  name: string
  /** a key of MaterialsPage.groups: the material it stands for */
  group: string
  /** a few words under the name */
  category: Tx
  /** who and where; empty = not shown */
  origin: Tx
  /** a paragraph whose first sentence sums the brand up on its own (the home page, search results) */
  about: Tx
  /** its ranges by name, shown on the list and, without swatches, on its page; may be empty */
  collections: Tx
  /** what else its catalogue holds beyond the swatches; may be empty */
  more: Tx
  /** a transparent image: the website paints its shape in the text colour. No alt text (the name stands beside it) */
  logo: Photo
  /** the alt text may stay empty: the website then says the brand's name */
  photo: FramedPhoto
  /** materials as its catalogue prints them; alt = the material's name */
  swatches: Photo[]
  catalogues: Catalogue[]
}

export function blankBrand(): BrandContent {
  return { slug: '', name: '', group: '', category: tx(), origin: tx(), about: tx(), collections: tx(), more: tx(), logo: { id: '', alt: tx() }, photo: framed(), swatches: [], catalogues: [] }
}

export const SPEC_KEYS = ['finish', 'size', 'variants', 'technical'] as const
export type SpecKey = (typeof SPEC_KEYS)[number]

/** One piece in the showroom (src/lib/products.ts + products.items). */
export interface MaterialContent {
  /** /<lang>/materials/<slug>, printed on the piece's NFC sticker and QR code; fixed from the first Publish on */
  slug: string
  /** BrandContent.slug; '' = none of the brands */
  brand: string
  /** a key of MaterialsPage.groups */
  group: string
  title: Tx
  /** the short description that opens the page */
  text: Tx
  /** the full text, paragraphs; may be empty */
  story: Tx
  /** the ones left empty are not shown */
  specs: Record<SpecKey, Tx>
  /** the first is the cover; only its alt text is required */
  photos: FramedPhoto[]
}

export function blankMaterial(): MaterialContent {
  return { slug: '', brand: '', group: '', title: tx(), text: tx(), story: tx(), specs: { finish: tx(), size: tx(), variants: tx(), technical: tx() }, photos: [] }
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
  /** per brand (slug): a line on what its projects show (empty = the first sentence of its `about`), and photos of finished work that belongs to no project here */
  brands: Record<string, { line: Tx; more: Photo[] }>
  /** stat = the words after the number of projects; itemCta = the link under each project */
  home: { title: Tx; stat: Tx; cta: Tx; itemCta: Tx }
}

/** A kind of material (stone, wood, ...). Brands and materials point at its key. */
export interface GroupDef {
  key: string
  label: Tx
}

/** Pengaturan Halaman Brand & Material (pages.key = 'materials'); `home` is the brands part of the home page. */
export interface MaterialsPage {
  meta: { title: Tx; description: Tx }
  title: Tx
  text: Tx
  closing: { title: Tx; text: Tx; cta: Tx }
  groups: GroupDef[]
  /** on a material's page while it has no specifications */
  onRequest: Tx
  /** WhatsApp texts: {product} stands for the material's name, {brand} for the brand's */
  messages: { catalogue: Tx; product: Tx; sample: Tx; visit: Tx; brand: Tx; brandCatalogue: Tx }
  /** stat = the words after the number of brands; itemCta = the link under each brand */
  home: { title: Tx; stat: Tx; cta: Tx; itemCta: Tx }
}

/** Pins on the home page's map: their places are drawn into it (src/components/home/location/data.ts), only the names can change. */
export const MAP_PLACES = 6
/** As many values as the home page has columns, and walkthrough stops as its two-digit numbers (01-09) count. */
export const MAX_VALUES = 5
export const MAX_STOPS = 9

/** Halaman Beranda (pages.key = 'home'). Its brands, projects and events parts are set with those pages (`home`). */
export interface HomePage {
  meta: { title: Tx; description: Tx }
  /** the title is drawn as the logo: this is what screen readers and search engines read */
  hero: { title: Tx }
  /** three screens; the photos (no alt text, they are cut to a shape) change from the first to the second screen */
  intro: { kicker: Tx; heading1: Tx; heading2: Tx; cta2: Tx; heading3: Tx; paragraph: Tx; cta: Tx; tall1: Photo; square1: Photo; tall2: Photo; square2: Photo }
  /** places: MAP_PLACES names, in the order of the pins */
  around: { kicker: Tx; heading: Tx; description: Tx; directions: Tx; siteLabel: Tx; places: string[] }
  values: { tag: Tx; huge: Tx; description: Tx; cta: Tx; items: TitledText[]; wide: FramedPhoto; tall: FramedPhoto }
  /** the alt text may stay empty: the website then says the stop's name */
  walkthrough: { heading: Tx; stops: { label: Tx; photo: FramedPhoto }[] }
}

/** Fixed by the layout of the about page: the four quadrants, the puzzle, and the collage of the building. */
export const ABOUT_PURPOSES = 4
export const ABOUT_AUDIENCES = 6
export const ABOUT_BUILDING = 7

/** Halaman Tentang (pages.key = 'about'). */
export interface AboutPage {
  meta: { title: Tx; description: Tx }
  hero: { kicker: Tx; title: Tx; description: Tx; photo: FramedPhoto }
  /** glossSa, glossJiwa = the words under SA and JIWA; name.meaning is read out instead of the drawing */
  intro: { kicker: Tx; title: Tx; lead: Tx; text: Tx; name: { label: Tx; glossSa: Tx; glossJiwa: Tx; meaning: Tx; text: Tx }; letter: { label: Tx; text: Tx }; mark: { label: Tx; text: Tx } }
  /** body = paragraphs */
  story: { kicker: Tx; title: Tx; statement: Tx; body: Tx; portrait: FramedPhoto; square: FramedPhoto }
  /** ABOUT_PURPOSES items: title = the big word */
  purpose: { kicker: Tx; title: Tx; intro: Tx; items: TitledText[] }
  /** ABOUT_AUDIENCES items */
  audience: { kicker: Tx; title: Tx; intro: Tx; items: { name: Tx; text: Tx; photo: FramedPhoto }[] }
  /** ABOUT_BUILDING photos; the first grows to fill the screen */
  building: { kicker: Tx; title: Tx; statement: Tx; text: Tx; photos: FramedPhoto[] }
  /** next = the label over the link to Brands & Materials, which carries nextPhoto */
  closing: { kicker: Tx; title: Tx; text: Tx; cta: Tx; next: Tx; nextPhoto: FramedPhoto }
}

export const NAV_KEYS = ['home', 'about', 'materials', 'projects', 'events', 'careers'] as const
export type NavKey = (typeof NAV_KEYS)[number]

/** Kontak & Footer (pages.key = 'site'): what every page shares. */
export interface SiteSettings {
  /**
   * whatsapp: as people write it ("+62 811-2526-3333"), shown like that; instagram: the account name; maps: the
   * Google Maps link; street, city, region: the address in the data for search engines
   */
  contact: { whatsapp: string; instagram: string; maps: string; street: string; city: string; region: string }
  /** the menu's words, also used in breadcrumbs and in the footer */
  nav: Record<NavKey, Tx>
  /** visit, contact and follow are the small labels over the address, the number and Instagram */
  footer: { heading: Tx; visit: Tx; address: Tx; contact: Tx; follow: Tx; rights: Tx; photo: FramedPhoto }
  /** the button on every page that opens WhatsApp, and the message it fills in */
  booking: { label: Tx; message: Tx }
}

/** The digits of a phone number as people write it, with the country code: "0811-2526-3333" -> "6281125263333". */
export const phoneDigits = (number: string) => number.replace(/\D/g, '').replace(/^0/, '62')

const titled = (): TitledText => ({ title: tx(), text: tx() })
const plain = (): Photo => ({ id: '', alt: tx() })
const times = <T>(n: number, make: () => T): T[] => Array.from({ length: n }, make)

export function blankHomePage(): HomePage {
  return {
    meta: { title: tx(), description: tx() },
    hero: { title: tx() },
    intro: { kicker: tx(), heading1: tx(), heading2: tx(), cta2: tx(), heading3: tx(), paragraph: tx(), cta: tx(), tall1: plain(), square1: plain(), tall2: plain(), square2: plain() },
    around: { kicker: tx(), heading: tx(), description: tx(), directions: tx(), siteLabel: tx(), places: times(MAP_PLACES, () => '') },
    values: { tag: tx(), huge: tx(), description: tx(), cta: tx(), items: [], wide: framed(), tall: framed() },
    walkthrough: { heading: tx(), stops: [] },
  }
}

export function blankAboutPage(): AboutPage {
  return {
    meta: { title: tx(), description: tx() },
    hero: { kicker: tx(), title: tx(), description: tx(), photo: framed() },
    intro: {
      kicker: tx(),
      title: tx(),
      lead: tx(),
      text: tx(),
      name: { label: tx(), glossSa: tx(), glossJiwa: tx(), meaning: tx(), text: tx() },
      letter: { label: tx(), text: tx() },
      mark: { label: tx(), text: tx() },
    },
    story: { kicker: tx(), title: tx(), statement: tx(), body: tx(), portrait: framed(), square: framed() },
    purpose: { kicker: tx(), title: tx(), intro: tx(), items: times(ABOUT_PURPOSES, titled) },
    audience: { kicker: tx(), title: tx(), intro: tx(), items: times(ABOUT_AUDIENCES, () => ({ name: tx(), text: tx(), photo: framed() })) },
    building: { kicker: tx(), title: tx(), statement: tx(), text: tx(), photos: times(ABOUT_BUILDING, framed) },
    closing: { kicker: tx(), title: tx(), text: tx(), cta: tx(), next: tx(), nextPhoto: framed() },
  }
}

export function blankSiteSettings(): SiteSettings {
  return {
    contact: { whatsapp: '', instagram: '', maps: '', street: '', city: '', region: '' },
    nav: { home: tx(), about: tx(), materials: tx(), projects: tx(), events: tx(), careers: tx() },
    footer: { heading: tx(), visit: tx(), address: tx(), contact: tx(), follow: tx(), rights: tx(), photo: framed() },
    booking: { label: tx(), message: tx() },
  }
}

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
    brands: {},
    home: { title: tx(), stat: tx(), cta: tx(), itemCta: tx() },
  }
}

export function blankMaterialsPage(): MaterialsPage {
  return {
    meta: { title: tx(), description: tx() },
    title: tx(),
    text: tx(),
    closing: { title: tx(), text: tx(), cta: tx() },
    groups: [],
    onRequest: tx(),
    messages: { catalogue: tx(), product: tx(), sample: tx(), visit: tx(), brand: tx(), brandCatalogue: tx() },
    home: { title: tx(), stat: tx(), cta: tx(), itemCta: tx() },
  }
}

/** Every competency key defined on the careers page. */
export const competencyKeys = (p: CareersPage) => p.values.items.flatMap((v) => v.competencies.map((c) => c.key)).filter(Boolean)

/** Makes keys that are not `taken` yet, from a text ("sales", "sales-2") or, when it slugifies to nothing, "<fallback>-1". */
const keyMaker = (taken: string[], fallback: string) => {
  const used = new Set(taken.filter(Boolean))
  return (text: string) => {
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

/**
 * Keys for new departments and competencies (key ''), from their English (else Indonesian) label or name, unique
 * within their list. A key, once given, never changes: roles point at it.
 */
export function assignKeys(p: CareersPage): CareersPage {
  const dept = keyMaker(p.departments.map((d) => d.key), 'dept')
  const comp = keyMaker(competencyKeys(p), 'comp')
  return {
    ...p,
    departments: p.departments.map((d) => (d.key ? d : { ...d, key: dept(d.label.en || d.label.id) })),
    values: {
      ...p.values,
      items: p.values.items.map((v) => ({ ...v, competencies: v.competencies.map((c) => (c.key ? c : { ...c, key: comp(c.name) })) })),
    },
  }
}

/** The same for new groups of materials: brands and materials point at the key. */
export function assignGroupKeys(p: MaterialsPage): MaterialsPage {
  const make = keyMaker(p.groups.map((g) => g.key), 'group')
  return { ...p, groups: p.groups.map((g) => (g.key ? g : { ...g, key: make(g.label.en || g.label.id) })) }
}
