import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Dialog } from '@cloudflare/kumo'
import {
  AddressBook,
  ArrowDown,
  ArrowElbowDownLeft,
  ArrowRight,
  ArrowUp,
  Briefcase,
  Browsers,
  Buildings,
  CalendarDots,
  House,
  ImagesSquare,
  MagnifyingGlass,
  Plus,
  Swatches,
  Tag,
  UserCircle,
  UsersThree,
  type Icon,
} from '@phosphor-icons/react'
import { useSession } from '../lib/session'
import { matches } from '../lib/format'
import type { ListItem } from '../lib/types'
import { useFetch } from '../lib/useFetch'
import { stateLabel } from '../components/StateBadge'

/*
 * Ctrl/⌘ K, after Cloudflare's quick search: the dashboard's pages as "Name - kind", then the records
 * whose title or address matches, the current row marked with an arrow, keyboard hints at the bottom.
 */

type Hit = { key: string; label: string; kind: string; to: string; icon: Icon }
type Group = { title: string; hits: Hit[] }

const RECORDS = 6

export function SearchPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const navigate = useNavigate()
  const { user } = useSession()
  const [q, setQ] = useState('')
  const [at, setAt] = useState(0)
  const list = useRef<HTMLDivElement>(null)
  // the lists are fetched only while the palette is open (and then come from the cache)
  const materials = useFetch<{ items: ListItem[] }>(open ? '/materials' : null)
  const brands = useFetch<{ items: ListItem[] }>(open ? '/brands' : null)
  const events = useFetch<{ items: ListItem[] }>(open ? '/events' : null)
  const projects = useFetch<{ items: ListItem[] }>(open ? '/projects' : null)
  const roles = useFetch<{ items: ListItem[] }>(open ? '/roles' : null)

  useEffect(() => {
    if (open) (setQ(''), setAt(0))
  }, [open])

  const groups = useMemo<Group[]>(() => {
    const pages: Hit[] = [
      { key: 'p:/', label: 'Ringkasan', kind: 'Halaman', to: '/', icon: House },
      { key: 'p:/materials', label: 'Material', kind: 'Konten', to: '/materials', icon: Swatches },
      { key: 'p:/materials/new', label: 'Material baru', kind: 'Material', to: '/materials/new', icon: Plus },
      { key: 'p:/brands', label: 'Brand', kind: 'Konten', to: '/brands', icon: Tag },
      { key: 'p:/brands/new', label: 'Brand baru', kind: 'Brand', to: '/brands/new', icon: Plus },
      { key: 'p:/materials/settings', label: 'Halaman Brand & Material', kind: 'Pengaturan halaman', to: '/materials/settings', icon: Browsers },
      { key: 'p:/events', label: 'Events', kind: 'Konten', to: '/events', icon: CalendarDots },
      { key: 'p:/events/new', label: 'Acara baru', kind: 'Events', to: '/events/new', icon: Plus },
      { key: 'p:/events/settings', label: 'Halaman Events', kind: 'Pengaturan halaman', to: '/events/settings', icon: Browsers },
      { key: 'p:/projects', label: 'Proyek', kind: 'Konten', to: '/projects', icon: Buildings },
      { key: 'p:/projects/new', label: 'Proyek baru', kind: 'Proyek', to: '/projects/new', icon: Plus },
      { key: 'p:/projects/settings', label: 'Halaman Proyek', kind: 'Pengaturan halaman', to: '/projects/settings', icon: Browsers },
      { key: 'p:/careers', label: 'Careers', kind: 'Konten', to: '/careers', icon: Briefcase },
      { key: 'p:/careers/new', label: 'Lowongan baru', kind: 'Careers', to: '/careers/new', icon: Plus },
      { key: 'p:/careers/settings', label: 'Halaman Careers', kind: 'Pengaturan halaman', to: '/careers/settings', icon: Browsers },
      { key: 'p:/home/settings', label: 'Halaman Beranda', kind: 'Pengaturan halaman', to: '/home/settings', icon: Browsers },
      { key: 'p:/about/settings', label: 'Halaman Tentang', kind: 'Pengaturan halaman', to: '/about/settings', icon: Browsers },
      { key: 'p:/site/settings', label: 'Kontak & Footer', kind: 'WhatsApp, telepon, Instagram, alamat, menu', to: '/site/settings', icon: AddressBook },
      { key: 'p:/media', label: 'Media', kind: 'Konten', to: '/media', icon: ImagesSquare },
      ...(user?.role === 'admin' ? [{ key: 'p:/users', label: 'Pengguna', kind: 'Admin', to: '/users', icon: UsersThree }] : []),
      { key: 'p:/profile', label: 'Profil & password', kind: 'Akun', to: '/profile', icon: UserCircle },
    ]
    if (!q.trim()) return [{ title: 'Halaman', hits: pages }]
    const records = (items: ListItem[] | undefined, noun: string, route: string, icon: Icon): Hit[] =>
      (items ?? [])
        .filter((i) => matches(`${i.title} ${i.slug}`, q))
        .slice(0, RECORDS)
        .map((i) => ({ key: `${route}/${i.id}`, label: i.title || 'Tanpa judul', kind: `${noun} · ${stateLabel[i.state]}`, to: `${route}/${i.id}`, icon }))
    return [
      { title: 'Halaman', hits: pages.filter((h) => matches(`${h.label} ${h.kind}`, q)) },
      { title: 'Material', hits: records(materials.data?.items, 'Material', '/materials', Swatches) },
      { title: 'Brand', hits: records(brands.data?.items, 'Brand', '/brands', Tag) },
      { title: 'Acara', hits: records(events.data?.items, 'Acara', '/events', CalendarDots) },
      { title: 'Proyek', hits: records(projects.data?.items, 'Proyek', '/projects', Buildings) },
      { title: 'Lowongan', hits: records(roles.data?.items, 'Lowongan', '/careers', Briefcase) },
    ].filter((g) => g.hits.length)
  }, [q, user, materials.data, brands.data, events.data, projects.data, roles.data])

  const flat = groups.flatMap((g) => g.hits)
  useEffect(() => {
    setAt(0)
  }, [q])
  // (a block, not an expression: scrollIntoView returns a promise in newer browsers, and an effect may only return a cleanup)
  useEffect(() => {
    list.current?.querySelector(`[data-i="${at}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [at])

  const go = (h: Hit | undefined) => {
    if (!h) return
    onOpenChange(false)
    navigate(h.to)
  }

  let n = -1
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog size="lg" className="w-[min(680px,94vw)] max-w-none overflow-hidden p-0 flex flex-col">
        <Dialog.Title className="sr-only">Cari cepat</Dialog.Title>
        <div className="flex items-center gap-3 border-b border-kumo-hairline px-5">
          <MagnifyingGlass size={20} className="shrink-0 text-kumo-subtle" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') (e.preventDefault(), setAt((i) => Math.min(flat.length - 1, i + 1)))
              if (e.key === 'ArrowUp') (e.preventDefault(), setAt((i) => Math.max(0, i - 1)))
              if (e.key === 'Enter') (e.preventDefault(), go(flat[at]))
            }}
            placeholder="Cari halaman, material, brand, acara, proyek, atau lowongan…"
            className="h-16 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-kumo-placeholder"
          />
          <kbd className="rounded-md border border-kumo-line px-1.5 py-0.5 font-sans text-xs text-kumo-subtle">Esc</kbd>
        </div>

        <div ref={list} className="min-h-0 flex-1 max-h-[min(56vh,420px)] overflow-y-auto px-2 py-2" role="listbox">
          {flat.length === 0 && <p className="px-3 py-12 text-center text-sm text-kumo-subtle">Tidak ada yang cocok dengan “{q}”.</p>}
          {groups.map((g) => (
            <div key={g.title} className="mb-1">
              <p className="px-3 pb-1 pt-2.5 text-[13px] font-medium text-kumo-subtle">{g.title}</p>
              {g.hits.map((h) => {
                const i = ++n
                const on = i === at
                return (
                  <button
                    key={`${g.title}${h.key}`}
                    data-i={i}
                    role="option"
                    aria-selected={on}
                    onMouseMove={() => setAt(i)}
                    onClick={() => go(h)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[15px] ${on ? 'bg-kumo-tint' : ''}`}
                  >
                    <h.icon size={18} className="shrink-0 text-kumo-subtle" />
                    <span className="min-w-0 truncate text-kumo-strong">{h.label}</span>
                    <span className="hidden shrink-0 text-kumo-subtle sm:inline">- {h.kind}</span>
                    <span className="flex-1" />
                    {on && <ArrowRight size={16} className="shrink-0 text-kumo-subtle" />}
                  </button>
                )
              })}
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-kumo-hairline bg-kumo-recessed/60 px-5 py-3 text-[13px] text-kumo-subtle">
          <span className="flex items-center gap-1.5">
            <Key>
              <ArrowUp size={12} />
            </Key>
            <Key>
              <ArrowDown size={12} />
            </Key>
            untuk pindah
          </span>
          <span className="flex items-center gap-1.5">
            <Key>
              <ArrowElbowDownLeft size={12} />
            </Key>
            untuk membuka
          </span>
        </div>
      </Dialog>
    </Dialog.Root>
  )
}

const Key = ({ children }: { children: ReactNode }) => (
  <kbd className="grid size-6 place-items-center rounded-md border border-kumo-line bg-kumo-base text-kumo-default">{children}</kbd>
)
