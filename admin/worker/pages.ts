import { Hono, type Context } from 'hono'
import type { z } from 'zod'
import { now, type AppEnv, type Env } from './env'
import { firstError } from './validate'
import { aboutPage, careersPage, eventsPage, homePage, materialsPage, projectsPage, siteSettings } from './schemas'
import { bumpVersion } from './version'
import { createPreview, langOf } from './preview'
import { missingMediaIssues } from './mediaRefs'
import { aboutPageIssues, careersPageIssues, eventsPageIssues, homePageIssues, issuesMessage, materialsPageIssues, projectsPageIssues, siteSettingsIssues, type Issue } from '../../shared/checklist'
import {
  assignGroupKeys,
  assignKeys,
  blankAboutPage,
  blankCareersPage,
  blankEventsPage,
  blankHomePage,
  blankMaterialsPage,
  blankProjectsPage,
  blankSiteSettings,
  competencyKeys,
  type AboutPage,
  type CareersPage,
  type EventsPage,
  type HomePage,
  type MaterialsPage,
  type ProjectsPage,
  type RoleContent,
  type SiteSettings,
} from '../../shared/content'

/*
 * The settings of every page, and what they share (`site`: contact details, menu, footer): one document each in
 * `pages`, with a draft and a published copy like events and roles, but only Simpan and Publish (no Turunkan, no Trash). A page never saved reads as the blank one.
 * Careers defines the departments and competencies roles point at by key, Brands & Materials the groups of materials
 * that brands and materials point at: one still in use cannot be removed.
 */

interface PageDocs {
  home: HomePage
  about: AboutPage
  materials: MaterialsPage
  projects: ProjectsPage
  events: EventsPage
  careers: CareersPage
  site: SiteSettings
}
export type PageKey = keyof PageDocs
type PageDoc = PageDocs[PageKey]
interface PageRow {
  key: PageKey
  draft: string
  published: string | null
  dirty: number
  updated_by: string | null
  updated_at: string
  published_at: string | null
}

const PAGES: { [K in PageKey]: { blank: () => PageDocs[K]; schema: z.ZodType<PageDocs[K]>; issues: (p: PageDocs[K]) => Issue[] } } = {
  home: { blank: blankHomePage, schema: homePage, issues: homePageIssues },
  about: { blank: blankAboutPage, schema: aboutPage, issues: aboutPageIssues },
  materials: { blank: blankMaterialsPage, schema: materialsPage, issues: materialsPageIssues },
  projects: { blank: blankProjectsPage, schema: projectsPage, issues: projectsPageIssues },
  events: { blank: blankEventsPage, schema: eventsPage, issues: eventsPageIssues },
  careers: { blank: blankCareersPage, schema: careersPage, issues: careersPageIssues },
  site: { blank: blankSiteSettings, schema: siteSettings, issues: siteSettingsIssues },
}
/** In the order of the menu. */
export const PAGE_KEYS = Object.keys(PAGES) as PageKey[]
/** What still stops this document's Publish (it was checked against its own page's schema when it was saved). */
const issuesOf = (key: PageKey, doc: PageDoc) => (PAGES[key].issues as (p: PageDoc) => Issue[])(doc)

const pageRow = (env: Env, key: PageKey) => env.CONTENT_DB.prepare('SELECT * FROM pages WHERE key = ?').bind(key).first<PageRow>()

/** A page's settings as the dashboard edits them. */
export async function readPage(env: Env, key: PageKey) {
  const r = await pageRow(env, key)
  return {
    key,
    saved: !!r,
    draft: r ? (JSON.parse(r.draft) as PageDoc) : PAGES[key].blank(),
    published: r?.published ? (JSON.parse(r.published) as PageDoc) : null,
    dirty: !!r?.dirty,
    updated_by: r?.updated_by ?? null,
    updated_at: r?.updated_at ?? null,
    published_at: r?.published_at ?? null,
  }
}

type Usage = { depts: Map<string, string[]>; comps: Map<string, string[]> }

/** Department and competency keys used by roles, with their titles: outside Trash (both copies), or only what is live. */
async function roleUsage(env: Env, liveOnly: boolean): Promise<Usage> {
  const sql = liveOnly
    ? "SELECT title, published AS a, NULL AS b FROM roles WHERE state = 'published'"
    : "SELECT title, draft AS a, published AS b FROM roles WHERE state != 'trashed'"
  const { results } = await env.CONTENT_DB.prepare(sql).all<{ title: string; a: string | null; b: string | null }>()
  const usage: Usage = { depts: new Map(), comps: new Map() }
  const add = (m: Map<string, string[]>, key: string | undefined, title: string) => {
    if (!key) return
    const list = m.get(key) ?? []
    if (!list.includes(title)) list.push(title)
    m.set(key, list)
  }
  for (const r of results)
    for (const json of [r.a, r.b]) {
      if (!json) continue
      const role = JSON.parse(json) as Partial<RoleContent>
      add(usage.depts, role.department, r.title)
      for (const k of role.competencies ?? []) add(usage.comps, k, r.title)
    }
  return usage
}

const deptName = (p: CareersPage | null, key: string) => {
  const d = p?.departments.find((x) => x.key === key)
  return d ? d.label.id || d.label.en || key : key
}
const compName = (p: CareersPage | null, key: string) => p?.values.items.flatMap((v) => v.competencies).find((c) => c.key === key)?.name || key

/**
 * The first department or competency a role uses that `next` no longer has, as the message to show. `known` limits
 * the check to keys the previous draft had (a save); without it every used key must be there (a Publish).
 */
function missingInUse(next: CareersPage, usage: Usage, names: CareersPage | null, who: string, known?: { depts: Set<string>; comps: Set<string> }) {
  const depts = new Set(next.departments.map((d) => d.key))
  const comps = new Set(competencyKeys(next))
  for (const [key, titles] of usage.depts)
    if (!depts.has(key) && (!known || known.depts.has(key))) return `Departemen “${deptName(names, key)}” masih dipakai ${who}: ${titles.join(', ')}. Ganti departemen lowongannya dulu.`
  for (const [key, titles] of usage.comps)
    if (!comps.has(key) && (!known || known.comps.has(key))) return `Kompetensi “${compName(names, key)}” masih dipakai ${who}: ${titles.join(', ')}. Lepaskan dari lowongannya dulu.`
  return null
}

/**
 * The first group of materials that a brand or material uses and `next` no longer has, as the message to show; as
 * missingInUse: `before` (the previous draft) limits a save to groups it had, a Publish (`liveOnly`) checks what is live.
 */
async function missingGroup(env: Env, next: MaterialsPage, before: MaterialsPage | null, liveOnly: boolean) {
  const part = (table: string) =>
    liveOnly
      ? `SELECT title, json_extract(published, '$.group') AS grp FROM ${table} WHERE state = 'published'`
      : `SELECT title, json_extract(draft, '$.group') AS grp FROM ${table} WHERE state != 'trashed' UNION SELECT title, json_extract(published, '$.group') FROM ${table} WHERE state != 'trashed' AND published IS NOT NULL`
  const { results } = await env.CONTENT_DB.prepare(`${part('brands')} UNION ${part('materials')}`).all<{ title: string; grp: string | null }>()
  const has = (p: MaterialsPage | null, key: string) => !!p?.groups.some((g) => g.key === key)
  const gone = results.find((r) => r.grp && !has(next, r.grp) && (liveOnly || has(before, r.grp)))?.grp
  if (!gone) return null
  const label = before?.groups.find((g) => g.key === gone)?.label
  const titles = [...new Set(results.filter((r) => r.grp === gone).map((r) => r.title))]
  return `Kelompok “${label?.id || label?.en || gone}” masih dipakai: ${titles.slice(0, 4).join(', ')}${titles.length > 4 ? ` dan ${titles.length - 4} lainnya` : ''}. Pindahkan dulu ke kelompok lain.`
}

export const pagesApi = new Hono<AppEnv>()

const keyOf = (c: Context<AppEnv>): PageKey | null => {
  const k = c.req.param('key') ?? ''
  return Object.hasOwn(PAGES, k) ? (k as PageKey) : null
}
const unknownPage = (c: Context<AppEnv>) => c.json({ error: 'not_found', message: 'Halaman tidak dikenal.' }, 404)

pagesApi.get('/:key', async (c) => {
  const key = keyOf(c)
  if (!key) return unknownPage(c)
  return c.json(await readPage(c.env, key))
})

pagesApi.put('/:key', async (c) => {
  const key = keyOf(c)
  if (!key) return unknownPage(c)
  const body = (await c.req.json().catch(() => null)) as { content?: unknown } | null
  const parsed = PAGES[key].schema.safeParse(body?.content)
  if (!parsed.success) return c.json({ error: 'invalid', message: firstError(parsed.error) }, 400)
  const row = await pageRow(c.env, key)
  let doc: PageDoc = parsed.data
  if (key === 'careers') {
    const next = assignKeys(doc as CareersPage)
    const before = row ? (JSON.parse(row.draft) as CareersPage) : null
    const known = { depts: new Set(before?.departments.map((d) => d.key) ?? []), comps: new Set(before ? competencyKeys(before) : []) }
    const blocked = missingInUse(next, await roleUsage(c.env, false), before, 'lowongan', known)
    if (blocked) return c.json({ error: 'in_use', message: blocked }, 409)
    doc = next
  }
  if (key === 'materials') {
    const next = assignGroupKeys(doc as MaterialsPage)
    const blocked = await missingGroup(c.env, next, row ? (JSON.parse(row.draft) as MaterialsPage) : null, false)
    if (blocked) return c.json({ error: 'in_use', message: blocked }, 409)
    doc = next
  }
  const json = JSON.stringify(doc)
  const dirty = row?.published === json ? 0 : 1
  const at = now()
  await c.env.CONTENT_DB.prepare(
    'INSERT INTO pages (key, draft, dirty, updated_by, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(key) DO UPDATE SET draft = excluded.draft, dirty = excluded.dirty, updated_by = excluded.updated_by, updated_at = excluded.updated_at',
  )
    .bind(key, json, dirty, c.get('user').name, at)
    .run()
  return c.json({ updated_at: at, dirty: !!dirty, draft: doc })
})

pagesApi.post('/:key/publish', async (c) => {
  const key = keyOf(c)
  if (!key) return unknownPage(c)
  const row = await pageRow(c.env, key)
  if (!row) return c.json({ error: 'not_saved', message: 'Simpan pengaturan halaman ini dulu.' }, 400)
  const doc = JSON.parse(row.draft) as PageDoc
  const issues = [...issuesOf(key, doc), ...(await missingMediaIssues(c.env, doc))]
  if (issues.length) return c.json({ error: 'incomplete', message: issuesMessage(issues), issues }, 400)
  if (key === 'careers') {
    const names = row.published ? (JSON.parse(row.published) as CareersPage) : (doc as CareersPage)
    const blocked = missingInUse(doc as CareersPage, await roleUsage(c.env, true), names, 'lowongan yang tayang')
    if (blocked) return c.json({ error: 'in_use', message: blocked }, 409)
  }
  if (key === 'materials') {
    const blocked = await missingGroup(c.env, doc as MaterialsPage, row.published ? (JSON.parse(row.published) as MaterialsPage) : null, true)
    if (blocked) return c.json({ error: 'in_use', message: blocked }, 409)
  }
  const at = now()
  // exactly the draft that was checked goes live; a save that landed meanwhile stays a draft (dirty = 1)
  const done = await c.env.CONTENT_DB.batch([
    c.env.CONTENT_DB.prepare('UPDATE pages SET published = ?1, dirty = (draft != ?1), published_at = ?2 WHERE key = ?3').bind(row.draft, at, key),
    bumpVersion(c.env),
  ])
  if (!done[0].meta.changes) return c.json({ error: 'changed', message: 'Data berubah di tempat lain. Muat ulang lalu coba lagi.' }, 409)
  return c.json({ published_at: at })
})

pagesApi.post('/:key/preview', async (c) => {
  const key = keyOf(c)
  if (!key) return unknownPage(c)
  const page = await readPage(c.env, key)
  return c.json(await createPreview(c.env, 'page', key, JSON.stringify(page.draft), await langOf(c)))
})
