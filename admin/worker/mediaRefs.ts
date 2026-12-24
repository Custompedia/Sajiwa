import type { Env } from './env'
import type { Issue } from '../../shared/checklist'

/*
 * Publish needs every photo a draft points at to still be in Media (a photo can be deleted while a draft that
 * references it is not live yet). A photo reference is any object with a string `id` and an `alt`: poster, gallery,
 * the page photos. The path is the field the dashboard jumps to. The same goes for a brand's PDFs: objects with a
 * string `file`.
 */

export interface MediaRef {
  id: string
  field: string
}

const isPhoto = (o: Record<string, unknown>) => (typeof o.id === 'string' && 'alt' in o ? o.id : '')
const isFile = (o: Record<string, unknown>) => (typeof o.file === 'string' ? o.file : '')

function refsOf(doc: unknown, idOf: (o: Record<string, unknown>) => string, path = ''): MediaRef[] {
  if (Array.isArray(doc)) return doc.flatMap((v, i) => refsOf(v, idOf, path ? `${path}.${i}` : String(i)))
  if (!doc || typeof doc !== 'object') return []
  const o = doc as Record<string, unknown>
  const id = idOf(o)
  const own: MediaRef[] = id ? [{ id, field: path }] : []
  return own.concat(Object.entries(o).flatMap(([k, v]) => refsOf(v, idOf, path ? `${path}.${k}` : k)))
}
export const mediaRefs = (doc: unknown) => refsOf(doc, isPhoto)

const FIELD_NAME: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^poster$/, () => 'poster'],
  [/^gallery\.(\d+)$/, (m) => `dokumentasi ${Number(m[1]) + 1}`],
  [/^hero\.photo$/, () => 'hero'],
  [/^benefits\.photo$/, () => 'benefit'],
  [/^intro\.(tall|square)([12])$/, (m) => `perkenalan layar ${m[2]} (${m[1] === 'tall' ? 'tinggi' : 'kotak'})`],
  [/^values\.(wide|tall)$/, (m) => `nilai (${m[1] === 'wide' ? 'lebar' : 'tinggi'})`],
  [/^walkthrough\.stops\.(\d+)\.photo$/, (m) => `tur showroom ${Number(m[1]) + 1}`],
  [/^story\.(portrait|square)$/, (m) => `keyakinan (${m[1] === 'portrait' ? 'tinggi' : 'kotak'})`],
  [/^audience\.items\.(\d+)\.photo$/, (m) => `mitra ${Number(m[1]) + 1}`],
  [/^building\.photos\.(\d+)$/, (m) => `gedung ${Number(m[1]) + 1}`],
  [/^closing\.nextPhoto$/, () => 'halaman berikutnya'],
  [/^footer\.photo$/, () => 'footer'],
  [/^photos\.(\d+)$/, (m) => `${Number(m[1]) + 1}`],
  [/^photo$/, () => 'brand'],
  [/^logo$/, () => 'logo'],
  [/^swatches\.(\d+)$/, (m) => `contoh material ${Number(m[1]) + 1}`],
  [/^brands\.([\w-]+)\.more\.(\d+)$/, (m) => `karya lain ${m[1]} ${Number(m[2]) + 1}`],
]
const nameOf = (field: string) => {
  for (const [re, name] of FIELD_NAME) {
    const m = field.match(re)
    if (m) return name(m)
  }
  return field
}

/** D1 allows 100 values per statement. */
const CHUNK = 90

/** The refs whose row is gone from `table`. */
async function missing(env: Env, table: 'media' | 'files', refs: MediaRef[]) {
  const ids = [...new Set(refs.map((r) => r.id))]
  const present = new Set<string>()
  for (let i = 0; i < ids.length; i += CHUNK) {
    const part = ids.slice(i, i + CHUNK)
    const { results } = await env.MEDIA_DB.prepare(`SELECT id FROM ${table} WHERE id IN (${part.map(() => '?').join(', ')})`)
      .bind(...part)
      .all<{ id: string }>()
    for (const r of results) present.add(r.id)
  }
  return refs.filter((r) => !present.has(r.id))
}

/** One issue per photo or PDF that is no longer stored; [] when all are there. */
export async function missingMediaIssues(env: Env, doc: unknown): Promise<Issue[]> {
  const issue = (r: MediaRef, text: string): Issue => ({ field: r.field, label: text, langs: [], text })
  const [photos, files] = await Promise.all([missing(env, 'media', mediaRefs(doc)), missing(env, 'files', refsOf(doc, isFile))])
  return [
    ...photos.map((r) => issue(r, `Foto ${nameOf(r.field)} sudah dihapus dari Media, pilih lagi`)),
    ...files.map((r) => issue(r, `File PDF ${Number(r.field.split('.').pop()) + 1} sudah tidak ada, unggah lagi`)),
  ]
}
