import type { Brand } from '../../../shared/catalogue'
import type { RecordState } from '../../../shared/content'

export type Kind = 'event' | 'role' | 'project'
export type PageKey = 'careers' | 'events' | 'projects'

/** GET /api/events, /api/roles or /api/projects: one row of the list. */
export interface ListItem {
  id: number
  slug: string
  state: RecordState
  /** the Indonesian title */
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
  /** events: the poster; projects: the cover */
  poster?: string | null
  /** roles */
  posted?: string
  department?: string | null
  /** roles: the competency keys of the draft, as JSON text */
  competencies?: string | null
  /** projects: the brand keys of the draft, as JSON text; the list page reads them into an array */
  brands?: string | Brand[]
  place?: string | null
  featured?: number | null
}

/** GET /api/events/:id, /api/roles/:id or /api/projects/:id */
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
  usedIn: { title: string; group: string; kind: 'event' | 'role' | 'project' | 'page' }[]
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
  pages: { key: PageKey; saved: boolean; live: boolean; dirty: boolean }[]
  /** bytes the total is measured against (R2's free 10 GB) */
  quota: number
}
