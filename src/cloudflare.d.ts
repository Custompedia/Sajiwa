/*
 * The Cloudflare bindings the website reads (wrangler.jsonc), as far as it uses them. The full types live in
 * @cloudflare/workers-types, which redefines the DOM's globals and so stays in the admin package.
 */
interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
}
interface D1Database {
  prepare(query: string): D1PreparedStatement;
}
interface R2Bucket {
  get(key: string): Promise<{ body: ReadableStream; httpEtag: string } | null>;
}
interface ExecutionContext {
  waitUntil(work: Promise<unknown>): void;
}
interface CloudflareEnv {
  CONTENT_DB?: D1Database;
  MEDIA_DB?: D1Database;
  MEDIA?: R2Bucket;
}
