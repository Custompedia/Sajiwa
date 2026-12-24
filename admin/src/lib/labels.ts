import type { ApplyChannel, Arrangement, EventFormat, EventType, JobType, Registration } from '../../../shared/content'
import type { Kind } from './types'

/** Per module: its API path, its dashboard route, the words for it, and its page on the website. */
export const KINDS: Record<Kind, { api: string; route: string; noun: string; newLabel: string; site: (slug: string) => string }> = {
  event: { api: '/events', route: '/events', noun: 'Acara', newLabel: 'Acara baru', site: (slug) => `/id/events/${slug}` },
  role: { api: '/roles', route: '/careers', noun: 'Lowongan', newLabel: 'Lowongan baru', site: (slug) => `/id/careers#posisi-${slug}` },
  brand: { api: '/brands', route: '/brands', noun: 'Brand', newLabel: 'Brand baru', site: (slug) => `/id/brands/${slug}` },
  material: { api: '/materials', route: '/materials', noun: 'Material', newLabel: 'Material baru', site: (slug) => `/id/materials/${slug}` },
  project: { api: '/projects', route: '/projects', noun: 'Proyek', newLabel: 'Proyek baru', site: (slug) => `/id/projects/${slug}` },
}

/* The dashboard's own words for the fixed choices (the website's are in its dictionaries). */
export const EVENT_TYPE_LABEL: Record<EventType, string> = { talk: 'Talk', workshop: 'Workshop', exhibition: 'Pameran', tour: 'Tur' }
export const EVENT_FORMAT_LABEL: Record<EventFormat, string> = { offline: 'Offline (di lokasi)', online: 'Online', hybrid: 'Hybrid' }
export const REGISTRATION_LABEL: Record<Registration, string> = { soon: 'Segera dibuka', open: 'Dibuka', full: 'Penuh', closed: 'Ditutup' }
export const JOB_TYPE_LABEL: Record<JobType, string> = { fullTime: 'Penuh waktu', partTime: 'Paruh waktu', internship: 'Magang' }
export const ARRANGEMENT_LABEL: Record<Arrangement, string> = { onsite: 'Di showroom', field: 'Lapangan', hybrid: 'Hybrid' }
export const CHANNEL_LABEL: Record<ApplyChannel, string> = { whatsapp: 'WhatsApp', email: 'Email', form: 'Google Form' }

/** A Kumo Select's items from a list of keys and their labels, in list order. */
export const options = <K extends string>(keys: readonly K[], label: Record<K, string>) => Object.fromEntries(keys.map((k) => [k, label[k]])) as Record<K, string>
