import type { RecordState } from '../../../shared/content'

export type Kind = 'event' | 'role' | 'project' | 'brand' | 'material'
export type PageKey = 'home' | 'about' | 'materials' | 'projects' | 'events' | 'careers' | 'site'

/** GET /api/events, /api/roles, /api/projects, /api/brands or /api/materials: one row of the list. */
export interface ListItem {
  id: number
  slug: string
  state: RecordState
  /** the Indonesian title, or a brand's name */
  title: string
  dirty: number
  updated_by: string | null
  updated_at: string
  published_at: string | null
  ever_published: number
  type: string | null
  example: number | null
  /** events */
  starts_at?: string
  /** events: the poster; projects and materials: the cover; brands: the photo */
  poster?: string | null
  /** roles */
  posted?: string
  department?: string | null
  /** roles: the competency keys of the draft, as JSON text */
  competencies?: string | null
  /** projects: the brand slugs of the draft, as JSON text; the list page reads them into an array */
  brands?: string | string[]
  place?: string | null
  featured?: number | null
  /** materials: the brand's slug, '' for none */
  brand?: string
  /** brands: the Indonesian category */
  category?: string
  /** brands and materials: the key of their group of materials */
  grp?: string | null
}

/** GET /api/events/:id and the same of the other kinds */
export interface ContentRecord<T> {
  id: number
  slug: string
  state: RecordState
  dirty: number
  created_by: string | null
  updated_by: string | null
  created_at: string
  updated_at: string
  published_at: string | null
  draft: T
  published: T | null
}

/** GET /api/pages/:key */
export interface PageRecord<T> {
  key: PageKey
  saved: boolean
  draft: T
  published: T | null
  dirty: boolean
  updated_by: string | null
  updated_at: string | null
  published_at: string | null
}

/** GET /api/media: one photo in the library, with where it is used. */
export interface MediaItem {
  id: string
  filename: string
  w: number
  h: number
  color: string
  sizes: number[]
  bytes: number
  original_bytes: number
  created_by: string | null
  created_at: string
  usedIn: { title: string; group: string; kind: Kind | 'page' }[]
}

/** How many records stand where; `changed` = live with changes not yet published. */
export type Counts = { [k in RecordState]: number } & { changed: number }

/** GET /api/storage */
export interface Storage {
  databases: { name: string; bytes: number; limit: number }[]
  buckets: { name: string; bytes: number; objects: number }[]
  events: Counts
  roles: Counts
  projects: Counts
  brands: Counts
  materials: Counts
  /** photos in the library */
  photos: number
  pages: { key: PageKey; saved: boolean; live: boolean; dirty: boolean }[]
  /** bytes the total is measured against (R2's free 10 GB) */
  quota: number
}
