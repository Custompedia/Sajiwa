import { now, type Env } from './env'

/**
 * The statement that changes meta.version, the website's cache key, to put in the same D1 batch as the change it
 * announces (Publish, Turunkan, Trash of something live): both happen or neither. The random part keeps two
 * publishes within the same millisecond apart.
 */
export const bumpVersion = (env: Env) =>
  env.CONTENT_DB.prepare("INSERT INTO meta (key, value) VALUES ('version', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(`${now()}.${crypto.randomUUID().slice(0, 8)}`)
