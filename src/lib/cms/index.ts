import "server-only";
import { cache } from "react";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { readPreviewSnapshot, readSnapshot, type EdgeCache, type Preview } from "./read";
import type { Snapshot } from "./types";

export type { Preview, Snapshot };

/** The Worker's bindings, or null outside one (`next start`, or `next dev` without the local database). */
async function bindings() {
  try {
    return await getCloudflareContext({ async: true });
  } catch {
    return null;
  }
}

/** Cloudflare's cache; Node has none. */
const edgeCache = () => (globalThis as { caches?: { default?: EdgeCache } }).caches?.default;

/** What the CMS has live, once per request. Call it after `await connection()`: it is never part of the build. */
export const getCms = cache(async (): Promise<Snapshot> => {
  const cf = await bindings();
  return readSnapshot(cf?.env ?? null, { cache: edgeCache(), waitUntil: cf ? (work) => cf.ctx.waitUntil(work) : undefined });
});

/** The draft behind `?preview=<token>`, laid over the live content; null when the link is unknown or expired. */
export const getPreview = cache(async (token: string): Promise<Preview | null> => {
  const [cf, live] = await Promise.all([bindings(), getCms()]);
  return readPreviewSnapshot(cf?.env ?? null, token, live);
});
