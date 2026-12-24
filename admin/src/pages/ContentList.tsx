import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Badge, Button, DropdownMenu, Empty, InputGroup, LayerCard, Pagination, Select } from '@cloudflare/kumo'
import {
  ArrowClockwise,
  ArrowCounterClockwise,
  ArrowSquareOut,
  Briefcase,
  Buildings,
  CalendarDots,
  DotsThree,
  Eye,
  EyeSlash,
  GearSix,
  MagnifyingGlass,
  PencilSimple,
  ArrowsDownUp,
  Plus,
  RocketLaunch,
  Trash,
} from '@phosphor-icons/react'
import { BRAND_NAME, BRANDS, type Brand } from '../../../shared/catalogue'
import { inBrandOrder, inSiteOrder, wibDate, wibTime, type CareersPage, type ProjectOrder } from '../../../shared/content'
import { ProjectOrderDialog, type ProjectItem } from '../components/ProjectOrderDialog'
import { StateBadge } from '../components/StateBadge'
import { Thumb } from '../components/Thumb'
import { Page } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { useContentActions } from '../lib/actions'
import { ago, date, matches } from '../lib/format'
import { EVENT_TYPE_LABEL, JOB_TYPE_LABEL, KINDS } from '../lib/labels'
import type { Kind, ListItem, PageRecord } from '../lib/types'
import { useFetch } from '../lib/useFetch'

const PER_PAGE = 15
const TABS = [
  ['active', 'Semua'],
  ['published', 'Tayang'],
  ['changed', 'Ada perubahan'],
  ['draft', 'Draft'],
  ['taken_down', 'Diturunkan'],
  ['trashed', 'Trash'],
] as const

/** Which status tab a row belongs to; "Ada perubahan" = live, with edits not yet on the website. */
const inTab = (i: ListItem, tab: string) => (tab === 'active' ? i.state !== 'trashed' : tab === 'changed' ? i.state === 'published' && !!i.dirty : i.state === tab)
const labelOf = (m: Record<string, string>, k: string | null | undefined) => (k ? (m[k] ?? k) : '')
/** "23 Okt 2026, 13.30 WIB", or the date alone for a date-only event. */
const when = (iso?: string) => (iso ? `${date(wibDate(iso))}${wibTime(iso) === '00:00' ? '' : `, ${wibTime(iso).replace(':', '.')} WIB`}` : '')

/** The words and the page on the website of each list. */
const LISTS = {
  event: {
    title: 'Events',
    page: 'Events & Activity',
    path: 'events',
    noun: 'acara',
    icon: CalendarDots,
    description: 'Acara di halaman Events & Activity, halaman detail acara, dan bagian acara di Beranda.',
    search: 'Cari judul atau alamat acara',
    sorts: { 'date:desc': 'Tanggal acara terbaru', 'date:asc': 'Tanggal acara terlama' },
  },
  role: {
    title: 'Careers',
    page: 'Careers',
    path: 'careers',
    noun: 'lowongan',
    icon: Briefcase,
    description: 'Lowongan di halaman Careers. Lowongan yang sudah terisi cukup diturunkan, tidak perlu dihapus.',
    search: 'Cari posisi atau departemen',
    sorts: { 'date:desc': 'Diposting terbaru', 'date:asc': 'Diposting terlama' },
  },
  project: {
    title: 'Proyek',
    page: 'Proyek',
    path: 'projects',
    noun: 'proyek',
    icon: Buildings,
    description: 'Proyek di halaman Proyek, halaman detailnya, dan bagian proyek di Beranda.',
    search: 'Cari nama, brand, atau lokasi',
    sorts: { 'order:asc': 'Urutan di website' },
  },
} as const

/* Events, roles or projects: status tabs, a search card, then the list (after Kadanglabo's ContentList). */
export function ContentList({ kind }: { kind: Kind }) {
  const isEvent = kind === 'event'
  const isProject = kind === 'project'
  const list = LISTS[kind]
  const k = KINDS[kind]
  const navigate = useNavigate()
  const { data, loading, reload } = useFetch<{ items: ListItem[] }>(k.api)
  const careers = useFetch<PageRecord<CareersPage>>(kind === 'role' ? '/pages/careers' : null)
  const order = useFetch<{ order: ProjectOrder<number> }>(isProject ? '/projects/order' : null)
  const actions = useContentActions(kind)
  const [q, setQ] = useState('')
  const [tab, setTab] = useState('active')
  const [sort, setSort] = useState<string>(Object.keys(list.sorts)[0])
  const [brand, setBrand] = useState<Brand | 'all'>('all')
  const [ordering, setOrdering] = useState(false)
  const [page, setPage] = useState(1)

  const deptLabel = useMemo(() => {
    const names = new Map((careers.data?.draft.departments ?? []).map((d) => [d.key, d.label.id || d.label.en]))
    return (key?: string | null) => (key ? (names.get(key) ?? key) : 'Tanpa departemen')
  }, [careers.data])

  // projects come in the order of the website; the other lists as the server sorted them
  const projects = useMemo<ProjectItem[]>(() => (isProject ? (data?.items ?? []).map((i) => ({ ...i, brands: JSON.parse(String(i.brands ?? '[]')) as Brand[] })) : []), [data, isProject])
  const items = useMemo<(ListItem | ProjectItem)[]>(() => {
    if (!isProject) return data?.items ?? []
    // by id first: ones without a place in the order then stand as on the website
    const byId = [...projects].sort((a, b) => a.id - b.id)
    const saved = order.data?.order ?? {}
    return brand === 'all' ? inSiteOrder(byId, saved, (p) => p.id) : inBrandOrder(byId, brand, saved, (p) => p.id)
  }, [data, projects, order.data, brand, isProject])

  const rows = useMemo(() => {
    let r = items.filter((i) => inTab(i, tab))
    if (q.trim()) r = r.filter((i) => matches(`${i.title} ${i.slug} ${kind === 'role' ? deptLabel(i.department) : isProject ? `${brandNames(i)} ${i.place ?? ''}` : ''}`, q))
    if (sort === 'order:asc') return r
    const [key, dir] = sort.split(':')
    // ascending comparisons; 'desc' flips them
    const by: Record<string, (a: ListItem, b: ListItem) => number> = {
      date: (a, b) => (a.starts_at ?? a.posted ?? '').localeCompare(b.starts_at ?? b.posted ?? '') || a.id - b.id,
      updated: (a, b) => a.updated_at.localeCompare(b.updated_at),
      title: (a, b) => a.title.localeCompare(b.title, 'id'),
    }
    const f = by[key] ?? by.date
    return [...r].sort((a, b) => (dir === 'asc' ? f(a, b) : f(b, a)))
  }, [items, tab, q, sort, kind, isProject, deptLabel])

  const pageRows = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const all = items
  const count = (t: string) => all.filter((i) => inTab(i, t)).length
  const tabs = TABS.filter(([t]) => t === 'active' || t === tab || count(t) > 0)
  // the last item left this tab (restored, published, removed): back to the full list rather than an empty tab
  const emptied = !!data && tab !== 'active' && count(tab) === 0
  useEffect(() => {
    if (emptied) setTab('active')
  }, [emptied])
  const reset = () => setPage(1)
  const filtered = !!q.trim() || tab !== 'active' || brand !== 'all'
  const Icon = list.icon
  const site = `${PUBLIC_SITE}/id/${list.path}`

  return (
    <Page
      title={list.title}
      pill={
        <a href={site} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[13px] font-medium ring-1 ring-kumo-line transition hover:bg-kumo-tint">
          {list.page} <ArrowSquareOut size={12} />
        </a>
      }
      description={list.description}
      actions={
        <>
          {isProject && (
            <Button icon={ArrowsDownUp} disabled={!data || !order.data} onClick={() => setOrdering(true)}>
              Atur urutan
            </Button>
          )}
          <Button icon={GearSix} onClick={() => navigate(`${k.route}/settings`)}>
            Pengaturan halaman
          </Button>
          <Button variant="primary" icon={Plus} onClick={() => navigate(`${k.route}/new`)}>
            {k.newLabel}
          </Button>
        </>
      }
    >
      {/* status tabs, underlined like Cloudflare's page tabs */}
      <nav className="mb-5 flex flex-wrap gap-x-6 border-b border-kumo-line" aria-label="Status">
        {tabs.map(([t, label]) => (
          <button
            key={t}
            onClick={() => (setTab(t), reset())}
            aria-current={tab === t ? 'page' : undefined}
            className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 pb-2.5 text-sm transition ${tab === t ? 'border-kumo-brand font-medium text-kumo-strong' : 'border-transparent text-kumo-subtle hover:text-kumo-strong'}`}
          >
            {label}
            <span className={`rounded-full px-1.5 py-px text-xs tabular-nums ${tab === t ? 'bg-kumo-tint text-kumo-strong' : 'bg-kumo-recessed text-kumo-subtle'}`}>{data ? count(t) : '-'}</span>
          </button>
        ))}
      </nav>

      <div className="mb-5 rounded-xl bg-kumo-recessed p-1.5 ring-1 ring-kumo-hairline">
        <div className="admin-filterbar flex flex-wrap items-stretch gap-0 overflow-hidden rounded-lg bg-kumo-base ring-1 ring-kumo-line sm:flex-nowrap">
          <InputGroup className="min-w-0 flex-1 rounded-none border-0 shadow-none ring-0 focus-within:ring-0">
            <InputGroup.Addon>
              <MagnifyingGlass size={16} />
            </InputGroup.Addon>
            <InputGroup.Input placeholder={list.search} aria-label="Cari" value={q} onChange={(e) => (setQ(e.target.value), reset())} />
          </InputGroup>
          <Divider />
          {isProject && (
            <>
              <Select
                aria-label="Brand"
                className="w-auto min-w-36 rounded-none border-0 shadow-none ring-0"
                value={brand}
                onValueChange={(v) => (setBrand(v as Brand | 'all'), reset())}
                items={{ all: 'Semua brand', ...Object.fromEntries(BRANDS.map((b) => [b, BRAND_NAME[b]])) }}
              />
              <Divider />
            </>
          )}
          <Select
            aria-label="Urutkan"
            className="w-auto min-w-44 rounded-none border-0 shadow-none ring-0"
            value={sort}
            onValueChange={(v) => setSort(String(v))}
            items={{ ...list.sorts, 'updated:desc': 'Terakhir diubah', 'title:asc': isProject ? 'Nama A-Z' : 'Judul A-Z' }}
          />
          <Divider />
          <button onClick={() => (void reload(), isProject && void order.reload())} className="grid w-11 shrink-0 place-items-center text-kumo-subtle transition hover:bg-kumo-tint" aria-label="Muat ulang">
            <ArrowClockwise size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {data && rows.length === 0 ? (
        <Empty
          className="border-kumo-line bg-kumo-base"
          icon={<Icon size={44} />}
          title={filtered ? 'Tidak ada yang cocok' : `Belum ada ${list.noun}`}
          description={filtered ? 'Coba kata kunci atau status lain.' : 'Mulai dengan membuat yang pertama.'}
          contents={
            filtered ? undefined : (
              <Button variant="primary" icon={Plus} onClick={() => navigate(`${k.route}/new`)}>
                {k.newLabel}
              </Button>
            )
          }
        />
      ) : (
        <LayerCard className="p-0">
          <LayerCard.Secondary className="flex items-center justify-between">
            <span>{tab === 'active' ? `Semua ${list.noun}` : TABS.find(([t]) => t === tab)?.[1]}</span>
            <span className="text-xs font-normal text-kumo-subtle">{data ? `${rows.length} ${list.noun}` : ''}</span>
          </LayerCard.Secondary>
          <LayerCard.Primary className="p-0">
            <ul className="divide-y divide-kumo-hairline">
              {!data &&
                Array.from({ length: 6 }, (_, i) => (
                  <li key={i} className="px-5 py-3">
                    <div className="h-10 animate-pulse rounded-md bg-kumo-recessed" />
                  </li>
                ))}
              {pageRows.map((r) => (
                <li key={r.id} className="admin-content-row flex cursor-pointer items-center gap-3 px-5 py-3 transition hover:bg-kumo-tint" onClick={() => navigate(`${k.route}/${r.id}`)}>
                  {kind !== 'role' ? (
                    <Thumb id={r.poster} className={`h-12 rounded-md ${isProject ? 'w-16' : 'w-10'}`} />
                  ) : (
                    <span className="grid size-10 shrink-0 place-items-center rounded-md bg-kumo-recessed text-kumo-subtle">
                      <Briefcase size={18} />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="flex min-w-0 items-center gap-2">
                      <Link to={`${k.route}/${r.id}`} className="truncate text-sm font-medium text-kumo-strong hover:underline" onClick={(event) => event.stopPropagation()}>
                        {r.title || 'Tanpa judul'}
                      </Link>
                      {!!r.example && <Badge variant="outline">Contoh</Badge>}
                      {!!r.featured && <Badge variant="outline">Beranda</Badge>}
                    </span>
                    <span className="block truncate text-xs text-kumo-subtle">
                      {isEvent
                        ? [when(r.starts_at), labelOf(EVENT_TYPE_LABEL, r.type)].filter(Boolean).join(' · ')
                        : isProject
                          ? [brandNames(r), r.place].filter(Boolean).join(' · ')
                          : [deptLabel(r.department), labelOf(JOB_TYPE_LABEL, r.type), r.posted ? `diposting ${date(r.posted)}` : ''].filter(Boolean).join(' · ')}
                      {kind !== 'role' && !r.poster && r.state !== 'trashed' && <span className="text-kumo-warning"> · belum ada {isEvent ? 'poster' : 'foto'}</span>}
                    </span>
                  </span>
                  <span className="hidden w-36 shrink-0 text-right text-xs text-kumo-subtle md:block">
                    Diubah {ago(r.updated_at)}
                    {r.updated_by && <span className="block text-kumo-inactive">oleh {r.updated_by}</span>}
                  </span>
                  <span className="admin-content-status flex w-40 shrink-0 justify-end">
                    <StateBadge state={r.state} dirty={!!r.dirty} />
                  </span>
                  <span onClick={(e) => e.stopPropagation()}>
                    <RowMenu kind={kind} row={r} actions={actions} onEdit={() => navigate(`${k.route}/${r.id}`)} />
                  </span>
                </li>
              ))}
            </ul>
          </LayerCard.Primary>
        </LayerCard>
      )}

      {rows.length > PER_PAGE && (
        <div className="mt-5 flex justify-end">
          <Pagination page={page} setPage={setPage} perPage={PER_PAGE} totalCount={rows.length} />
        </div>
      )}
      {actions.dialog}
      {isProject && <ProjectOrderDialog open={ordering} onOpenChange={setOrdering} items={projects.filter((p) => p.state !== 'trashed').sort((a, b) => a.id - b.id)} order={order.data?.order ?? {}} />}
    </Page>
  )
}

/** "Astral & Smartwood" */
const brandNames = (i: ListItem | ProjectItem) => (Array.isArray(i.brands) ? i.brands.map((b) => BRAND_NAME[b]).join(' & ') : '')

const Divider = () => <span className="hidden w-px shrink-0 bg-kumo-line sm:block" />

function RowMenu({ kind, row, actions, onEdit }: { kind: Kind; row: ListItem; actions: ReturnType<typeof useContentActions>; onEdit: () => void }) {
  const live = row.state === 'published'
  return (
    <DropdownMenu>
      <DropdownMenu.Trigger render={<Button variant="ghost" size="sm" shape="square" aria-label={`Pilihan untuk ${row.title}`} icon={<DotsThree weight="bold" size={18} />} />} />
      <DropdownMenu.Content align="end" className="min-w-52">
        {row.state === 'trashed' ? (
          <>
            <DropdownMenu.Item icon={ArrowCounterClockwise} onClick={() => void actions.restore(row.id, row.title)}>
              Pulihkan
            </DropdownMenu.Item>
            <DropdownMenu.Separator />
            <DropdownMenu.Item icon={Trash} variant="danger" onClick={() => void actions.remove(row.id, row.title)}>
              Hapus permanen
            </DropdownMenu.Item>
          </>
        ) : (
          <>
            <DropdownMenu.Item icon={PencilSimple} onClick={onEdit}>
              Edit
            </DropdownMenu.Item>
            <DropdownMenu.Item icon={Eye} onClick={() => void actions.preview(row.id)}>
              Preview
            </DropdownMenu.Item>
            {live && (
              <DropdownMenu.LinkItem href={`${PUBLIC_SITE}${KINDS[kind].site(row.slug)}`} target="_blank" icon={ArrowSquareOut}>
                Lihat di website
              </DropdownMenu.LinkItem>
            )}
            <DropdownMenu.Separator />
            {(!live || !!row.dirty) && (
              <DropdownMenu.Item icon={RocketLaunch} onClick={() => void actions.publish(row.id, row.title)}>
                {live ? 'Publish perubahan' : 'Publish'}
              </DropdownMenu.Item>
            )}
            {live && (
              <DropdownMenu.Item icon={EyeSlash} onClick={() => void actions.takedown(row.id, row.title)}>
                Turunkan dari website
              </DropdownMenu.Item>
            )}
            <DropdownMenu.Separator />
            <DropdownMenu.Item icon={Trash} variant="danger" onClick={() => void actions.trash(row.id, row.title, live)}>
              Pindahkan ke Trash
            </DropdownMenu.Item>
          </>
        )}
      </DropdownMenu.Content>
    </DropdownMenu>
  )
}
