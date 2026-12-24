import { inOrder, inSiteOrder, type BrandContent, type MediaMeta, type ProjectContent, type ProjectOrder } from "@shared/content";
import { readPreview, type PreviewRecord } from "@shared/preview";
import { builtin } from "./builtin";
import { asAboutPage, asBrand, asCareersPage, asEvent, asEventsPage, asHomePage, asMaterial, asMaterialsPage, asProject, asProjectsPage, asRole, asSiteSettings } from "./shape";
import type { Snapshot } from "./types";

/*
 * Reading the CMS's databases. Plain functions over the bindings, no Next.js, so the tests run them against SQLite
 * (admin/tests/test-website.mjs); pages use src/lib/cms/index.ts.
 *
 * Each visit reads one small value, meta.version, which changes on every Publish and take-down. The published content
 * itself is kept as one JSON copy per version in Cloudflare's cache, and in this isolate's memory. A second copy, under
 * a fixed address, is the last content that was read: what the site shows while the database does not answer.
 */

export type CmsDb = { CONTENT_DB: D1Database; MEDIA_DB: D1Database };
export type EdgeCache = { match(key: string): Promise<Response | undefined>; put(key: string, value: Response): Promise<void> };
export type ReadOptions = {
  cache?: EdgeCache;
  /** Keeps the Worker alive for work after the response (ctx.waitUntil). */
  waitUntil?: (work: Promise<unknown>) => void;
  timeout?: number;
};

/** Raise when the shape of Snapshot changes: a copy cached by an older deploy is then never read. */
const FORMAT = 4;
const TIMEOUT = 4000;
const DAY = 86400;
/** After a failure, how long this isolate leaves the database alone: visitors then do not wait for the timeout each. */
const PAUSE = 15_000;
const CACHE = `https://cms.sajiwa.internal/`;
const LAST = `${CACHE}last?format=${FORMAT}`;

let memo: { key: string; snapshot: Snapshot } | undefined;
let pausedUntil = 0;

/** The content of a published copy; an unusable one is logged and skipped, so one bad row cannot take the page down. */
function parse<T>(json: string | null, what: string, as: (value: unknown) => T | null): T | null {
  if (!json) return null;
  let value: T | null = null;
  try {
    value = as(JSON.parse(json));
  } catch {}
  if (value === null) console.error(`CMS: ${what} is not usable, skipped`);
  return value;
}
const asWidths = (v: unknown) => (Array.isArray(v) && v.length ? (v as number[]) : null);

/** Every photo id the content uses. */
export function photoIds(...content: unknown[]): string[] {
  const ids = new Set<string>();
  const walk = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") {
      // a Photo is the only object with an id and an alt
      if ("id" in v && "alt" in v && typeof v.id === "string" && v.id) ids.add(v.id);
      Object.values(v).forEach(walk);
    }
  };
  content.forEach(walk);
  return [...ids];
}

/** D1 allows 100 values per statement. */
const CHUNK = 90;

export async function readMedia(db: D1Database, ids: string[]): Promise<Record<string, MediaMeta>> {
  const media: Record<string, MediaMeta> = {};
  const wanted = ids.filter((id) => !id.startsWith("/"));
  for (let i = 0; i < wanted.length; i += CHUNK) {
    const part = wanted.slice(i, i + CHUNK);
    const { results } = await db
      .prepare(`SELECT id, w, h, color, sizes FROM media WHERE id IN (${part.map(() => "?").join(", ")})`)
      .bind(...part)
      .all<{ id: string; w: number; h: number; color: string; sizes: string }>();
    for (const m of results) media[m.id] = { w: m.w, h: m.h, c: m.color, s: parse(m.sizes, `media ${m.id}`, asWidths) ?? [m.w] };
  }
  return media;
}

const asIds = (v: unknown) => (Array.isArray(v) ? (v as number[]) : null);
/** The projects in the order of the site, each with only the brands that are there. */
const linked = (projects: ProjectContent[], brands: BrandContent[], order: ProjectOrder<string>) => {
  const slugs = brands.map((b) => b.slug);
  return inSiteOrder(
    projects.map((p) => ({ ...p, brands: p.brands.filter((b) => slugs.includes(b)) })),
    slugs,
    order,
    (p) => p.slug,
  );
};

async function readAll(db: CmsDb): Promise<Snapshot> {
  type Row = { id: number; slug: string; published: string | null };
  const live = (table: "events" | "roles" | "projects" | "brands" | "materials") => db.CONTENT_DB.prepare(`SELECT id, slug, published FROM ${table} WHERE state = 'published' AND published IS NOT NULL ORDER BY id`).all<Row>();
  const [events, roles, projects, brandRows, materialRows, orders, places, pages] = await Promise.all([
    live("events"),
    live("roles"),
    live("projects"),
    live("brands"),
    live("materials"),
    db.CONTENT_DB.prepare("SELECT brand, ids FROM project_order").all<{ brand: string; ids: string }>(),
    db.CONTENT_DB.prepare("SELECT kind, ids FROM catalogue_order").all<{ kind: string; ids: string }>(),
    db.CONTENT_DB.prepare("SELECT key, published FROM pages").all<{ key: string; published: string | null }>(),
  ]);
  const page = <T>(key: string, as: (v: unknown) => T | null) => parse(pages.results.find((p) => p.key === key)?.published ?? null, `page ${key}`, as);
  // the order is kept by row id, because the address of a draft may still change
  const slugs = new Map(projects.results.map((r) => [r.id, r.slug]));
  const projectOrder: ProjectOrder<string> = Object.fromEntries(
    orders.results.map((o) => [o.brand, (parse(o.ids, `order ${o.brand}`, asIds) ?? []).map((id) => slugs.get(id)).filter((s) => s !== undefined)]),
  );
  /** The content of these rows, in the order set in the dashboard. */
  const placed = <T>(kind: "brand" | "material", rows: Row[], as: (v: unknown) => T | null) =>
    inOrder(rows, parse(places.results.find((o) => o.kind === kind)?.ids ?? null, `order of ${kind}`, asIds) ?? [], (r) => r.id)
      .map((r) => parse(r.published, `${kind} ${r.slug}`, as))
      .filter((x) => x !== null);
  const brands = placed("brand", brandRows.results, asBrand);
  const content = {
    events: events.results.map((r) => parse(r.published, `event ${r.slug}`, asEvent)).filter((e) => e !== null),
    roles: roles.results.map((r) => parse(r.published, `role ${r.slug}`, asRole)).filter((r) => r !== null),
    projects: linked(projects.results.map((r) => parse(r.published, `project ${r.slug}`, asProject)).filter((p) => p !== null), brands, projectOrder),
    projectOrder,
    brands,
    materials: placed("material", materialRows.results, asMaterial),
    // a page never published from the CMS keeps the text that ships with the site
    careers: page("careers", asCareersPage) ?? builtin().careers,
    eventsPage: page("events", asEventsPage) ?? builtin().eventsPage,
    projectsPage: page("projects", asProjectsPage) ?? builtin().projectsPage,
    materialsPage: page("materials", asMaterialsPage) ?? builtin().materialsPage,
    homePage: page("home", asHomePage) ?? builtin().homePage,
    aboutPage: page("about", asAboutPage) ?? builtin().aboutPage,
    site: page("site", asSiteSettings) ?? builtin().site,
  };
  return { source: "cms", ...content, media: await readMedia(db.MEDIA_DB, photoIds(content)) };
}

async function cached(cache: EdgeCache | undefined, key: string): Promise<Snapshot | undefined> {
  const hit = await cache?.match(key).catch(() => undefined);
  return hit?.json().catch(() => undefined) as Promise<Snapshot | undefined>;
}

async function readLive(db: CmsDb, { cache, waitUntil }: ReadOptions): Promise<Snapshot> {
  // the version first: content read after it can only be newer, never older, than the version it is kept under
  const row = await db.CONTENT_DB.prepare("SELECT value FROM meta WHERE key = 'version'").first<{ value: string }>();
  if (!row) throw new Error("meta.version is missing");
  const key = `${CACHE}live?format=${FORMAT}&version=${encodeURIComponent(row.value)}`;
  if (memo?.key === key) return memo.snapshot;

  const snapshot = await cached(cache, key);
  if (snapshot) {
    memo = { key, snapshot };
    return snapshot;
  }
  const fresh = await readAll(db);
  memo = { key, snapshot: fresh };
  if (cache) {
    const body = JSON.stringify(fresh);
    const keep = (k: string, days: number) => cache.put(k, new Response(body, { headers: { "content-type": "application/json", "cache-control": `public, max-age=${days * DAY}` } })).catch(() => {});
    const stored = Promise.all([keep(key, 1), keep(LAST, 30)]);
    waitUntil?.(stored);
  }
  return fresh;
}

function within<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`no answer within ${ms} ms`)), ms);
  });
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
}

/**
 * What is live now. Never throws: while the database does not answer, the last content that was read, and the content
 * that ships with the site when there is none (or no database at all).
 */
export async function readSnapshot(db: Partial<CmsDb> | null, options: ReadOptions = {}): Promise<Snapshot> {
  if (!db?.CONTENT_DB || !db.MEDIA_DB) {
    console.error("CMS: database not readable (the bindings are missing), showing the built-in content.");
    return builtin();
  }
  if (Date.now() >= pausedUntil) {
    try {
      return await within(readLive(db as CmsDb, options), options.timeout ?? TIMEOUT);
    } catch (error) {
      pausedUntil = Date.now() + PAUSE;
      console.error("CMS: database not readable, showing the last content read.", error);
    }
  }
  const last = memo?.snapshot ?? (await within(cached(options.cache, LAST), 1000).catch(() => undefined));
  return { ...(last ?? builtin()), outage: true };
}

export type Preview = { kind: PreviewRecord["kind"]; ref: string; snapshot: Snapshot };

/**
 * The live content with one draft put in its place, for a Preview link; null when the link is unknown or past its
 * hour. Never cached.
 */
export async function readPreviewSnapshot(db: Partial<CmsDb> | null, token: string, live: Snapshot, timeout = TIMEOUT): Promise<Preview | null> {
  if (!db?.CONTENT_DB || !db.MEDIA_DB) return null;
  const { CONTENT_DB, MEDIA_DB } = db;
  try {
    return await within(
      (async () => {
        const p = await readPreview(CONTENT_DB, token);
        if (!p) return null;
        const snapshot = { ...live };
        const draft = { ...(p.content as object), slug: p.ref };
        const usable = <T>(value: T | null): T => {
          if (value === null) throw new Error(`the draft of ${p.kind} ${p.ref} is not usable`);
          return value;
        };
        const replace = <T extends { slug: string }>(items: T[], item: T) => [...items.filter((x) => x.slug !== p.ref), item];
        /** in the place of the live copy; a new one comes last */
        const inPlace = <T extends { slug: string }>(items: T[], item: T) => (items.some((x) => x.slug === p.ref) ? items.map((x) => (x.slug === p.ref ? item : x)) : [...items, item]);
        if (p.kind === "event") snapshot.events = replace(live.events, usable(asEvent(draft)));
        else if (p.kind === "role") snapshot.roles = replace(live.roles, usable(asRole(draft)));
        else if (p.kind === "project") snapshot.projects = linked(replace(live.projects, usable(asProject(draft))), live.brands, live.projectOrder);
        else if (p.kind === "brand") snapshot.brands = inPlace(live.brands, usable(asBrand(draft)));
        else if (p.kind === "material") snapshot.materials = inPlace(live.materials, usable(asMaterial(draft)));
        else if (p.ref === "careers") snapshot.careers = usable(asCareersPage(p.content));
        else if (p.ref === "projects") snapshot.projectsPage = usable(asProjectsPage(p.content));
        else if (p.ref === "materials") snapshot.materialsPage = usable(asMaterialsPage(p.content));
        else if (p.ref === "home") snapshot.homePage = usable(asHomePage(p.content));
        else if (p.ref === "about") snapshot.aboutPage = usable(asAboutPage(p.content));
        else if (p.ref === "site") snapshot.site = usable(asSiteSettings(p.content));
        else snapshot.eventsPage = usable(asEventsPage(p.content));
        const missing = photoIds(p.content).filter((id) => !live.media[id]);
        snapshot.media = { ...live.media, ...(await readMedia(MEDIA_DB, missing)) };
        return { kind: p.kind, ref: p.ref, snapshot };
      })(),
      timeout,
    );
  } catch (error) {
    console.error("CMS: preview not readable.", error);
    return null;
  }
}
