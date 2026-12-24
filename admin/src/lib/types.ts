import type { RecordState } from '../../../shared/content'

export type Kind = 'event' | 'role'

/** GET /api/events or /api/roles: one row of the list. */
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
  poster?: string | null
  /** roles */
  posted?: string
  department?: string | null
  /** roles: the competency keys of the draft, as JSON text */
  competencies?: string | null
}

/** GET /api/events/:id or /api/roles/:id */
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
  key: 'careers' | 'events'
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
  usedIn: { title: string; group: string; kind: 'event' | 'role' | 'page' }[]
}

/** How many records stand where; `changed` = live with changes not yet published. */
export type Counts = { [k in RecordState]: number } & { changed: number }

/** GET /api/storage */
export interface Storage {
  databases: { name: string; bytes: number; limit: number }[]
  buckets: { name: string; bytes: number; objects: number }[]
  events: Counts
  roles: Counts
  pages: { key: 'careers' | 'events'; saved: boolean; live: boolean; dirty: boolean }[]
  /** bytes the total is measured against (R2's free 10 GB) */
  quota: number
}
