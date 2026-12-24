/*
 * Uploads: images at GET /media/{id}-{width}.webp and PDFs at /media/{id}.pdf, from the R2 bucket. Served by the dashboard's Worker and by the
 * website's (worker.mjs; src/app/media in `next dev`). A file never changes under its name (every upload gets a new
 * id), so the edge keeps it for a year.
 */

export const MEDIA_PATH = /^\/media\/[a-z0-9-]+(-\d+\.webp|\.pdf)$/

export async function serveMedia(bucket: R2Bucket, req: Request, ctx: ExecutionContext): Promise<Response> {
  const { pathname } = new URL(req.url)
  if (!MEDIA_PATH.test(pathname)) return new Response('Not found', { status: 404 })
  // none in `next dev`, where the website serves this from Node
  const cache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default
  const key = new Request(new URL(pathname, req.url).toString())
  const hit = await cache?.match(key)
  if (hit) {
    const etag = hit.headers.get('etag')
    return etag && req.headers.get('if-none-match') === etag ? new Response(null, { status: 304, headers: hit.headers }) : hit
  }
  const obj = await bucket.get(pathname.slice(1))
  if (!obj) return new Response('Not found', { status: 404 })
  const headers = new Headers({ 'content-type': pathname.endsWith('.pdf') ? 'application/pdf' : 'image/webp', 'cache-control': 'public, max-age=31536000, immutable', etag: obj.httpEtag, 'x-content-type-options': 'nosniff' })
  const res = new Response(obj.body, { headers })
  if (cache) ctx.waitUntil(cache.put(key, res.clone()))
  return res
}
