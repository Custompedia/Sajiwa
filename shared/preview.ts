/*
 * A draft shown on the website through a private link (Preview in the dashboard). The admin Worker writes the
 * `previews` table; this reads one by its token, for the admin's public route now and the website in plan 3.
 */

export interface PreviewRecord {
  kind: 'event' | 'role' | 'project' | 'material' | 'brand' | 'page'
  /** the record's slug, or the page key */
  ref: string
  content: unknown
  expires_at: string
}

/** The draft behind a token, or null when the token is unknown or past its hour. */
export async function readPreview(db: D1Database, token: string): Promise<PreviewRecord | null> {
  if (!/^[\w-]{20,100}$/.test(token)) return null
  const r = await db
    .prepare('SELECT kind, ref, content, expires_at FROM previews WHERE token = ? AND expires_at > ?')
    .bind(token, new Date().toISOString())
    .first<{ kind: PreviewRecord['kind']; ref: string; content: string; expires_at: string }>()
  return r ? { kind: r.kind, ref: r.ref, content: JSON.parse(r.content), expires_at: r.expires_at } : null
}
