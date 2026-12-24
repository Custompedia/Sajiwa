import type { Env } from './env'
import type { Issue } from '../../shared/checklist'

/*
 * Publish needs every photo a draft points at to still be in Media (a photo can be deleted while a draft that
 * references it is not live yet). A photo reference is any object with a string `id` and an `alt`: poster, gallery,
 * the page photos. The path is the field the dashboard jumps to.
 */

export interface MediaRef {
  id: string
  field: string
}

export function mediaRefs(doc: unknown, path = ''): MediaRef[] {
  if (Array.isArray(doc)) return doc.flatMap((v, i) => mediaRefs(v, path ? `${path}.${i}` : String(i)))
  if (!doc || typeof doc !== 'object') return []
  const o = doc as Record<string, unknown>
  const own: MediaRef[] = typeof o.id === 'string' && o.id && 'alt' in o ? [{ id: o.id, field: path }] : []
  return own.concat(Object.entries(o).flatMap(([k, v]) => mediaRefs(v, path ? `${path}.${k}` : k)))
}

const FIELD_NAME: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^poster$/, () => 'poster'],
  [/^gallery\.(\d+)$/, (m) => `dokumentasi ${Number(m[1]) + 1}`],
  [/^hero\.photo$/, () => 'hero'],
  [/^benefits\.photo$/, () => 'benefit'],
]
const nameOf = (field: string) => {
  for (const [re, name] of FIELD_NAME) {
    const m = field.match(re)
    if (m) return name(m)
  }
  return field
}

/** One issue per photo that is no longer in Media; [] when all are there. */
export async function missingMediaIssues(env: Env, doc: unknown): Promise<Issue[]> {
  const refs = mediaRefs(doc)
  if (!refs.length) return []
  const ids = [...new Set(refs.map((r) => r.id))]
  const { results } = await env.MEDIA_DB.prepare(`SELECT id FROM media WHERE id IN (${ids.map(() => '?').join(', ')})`)
    .bind(...ids)
    .all<{ id: string }>()
  const present = new Set(results.map((r) => r.id))
  return refs
    .filter((r) => !present.has(r.id))
    .map((r) => {
      const text = `Foto ${nameOf(r.field)} sudah dihapus dari Media, pilih lagi`
      return { field: r.field, label: text, langs: [], text }
    })
}
