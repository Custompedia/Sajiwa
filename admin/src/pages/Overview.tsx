import { useNavigate } from 'react-router'
import { Button, LayerCard } from '@cloudflare/kumo'
import { Briefcase, Buildings, CalendarDots, CaretRight, ImagesSquare, Plus, Swatches, Tag } from '@phosphor-icons/react'
import { StateBadge } from '../components/StateBadge'
import { Page } from '../layout/Page'
import { bytes } from '../lib/format'
import { useSession } from '../lib/session'
import type { Counts, Storage } from '../lib/types'
import { useFetch } from '../lib/useFetch'

/** "2 draft · 1 ada perubahan · 1 diturunkan", leaving out what is zero. */
const breakdown = (c: Counts | undefined) =>
  c ? [c.draft && `${c.draft} draft`, c.changed && `${c.changed} ada perubahan`, c.taken_down && `${c.taken_down} diturunkan`].filter(Boolean).join(' · ') || 'tidak ada draft' : ''

const PAGES = [
  { key: 'home', label: 'Halaman Beranda', where: 'Perkenalan, peta, nilai brand, dan tur showroom', to: '/home/settings' },
  { key: 'about', label: 'Halaman Tentang', where: 'Semua teks dan foto halaman Tentang', to: '/about/settings' },
  { key: 'materials', label: 'Halaman Brand & Material', where: 'Halaman Brand & Material, kelompok material, pesan WhatsApp, dan bagian brand di Beranda', to: '/materials/settings' },
  { key: 'events', label: 'Halaman Events', where: 'Events & Activity dan bagian acara di Beranda', to: '/events/settings' },
  { key: 'projects', label: 'Halaman Proyek', where: 'Halaman Proyek, kalimat per brand, dan bagian proyek di Beranda', to: '/projects/settings' },
  { key: 'careers', label: 'Halaman Careers', where: 'Visi & misi, nilai IDEAS, benefit, departemen, cara melamar', to: '/careers/settings' },
  { key: 'site', label: 'Kontak & Footer', where: 'Nomor WhatsApp, Instagram, alamat, nama menu, dan footer di semua halaman', to: '/site/settings' },
] as const

/** The first page after sign-in: what is live, what waits, and the page settings. */
export function Overview() {
  const { user } = useSession()
  const navigate = useNavigate()
  const { data: s } = useFetch<Storage>('/storage')
  const used = s ? s.buckets.reduce((n, b) => n + b.bytes, 0) : undefined

  const tiles = [
    { label: 'Material tayang', value: s?.materials.published, sub: breakdown(s?.materials), icon: Swatches, to: '/materials' },
    { label: 'Brand tayang', value: s?.brands.published, sub: breakdown(s?.brands), icon: Tag, to: '/brands' },
    { label: 'Acara tayang', value: s?.events.published, sub: breakdown(s?.events), icon: CalendarDots, to: '/events' },
    { label: 'Proyek tayang', value: s?.projects.published, sub: breakdown(s?.projects), icon: Buildings, to: '/projects' },
    { label: 'Lowongan tayang', value: s?.roles.published, sub: breakdown(s?.roles), icon: Briefcase, to: '/careers' },
    { label: 'Foto di Media', value: s?.photos, sub: s && used !== undefined ? `${bytes(used)} dari ${bytes(s.quota)} gratis per bulan` : '', icon: ImagesSquare, to: '/media' },
  ]

  return (
    <Page
      title={`Halo, ${user?.name.split(' ')[0]}`}
      description="Ringkasan konten website SAJIWA."
      actions={
        <>
          <Button icon={Plus} onClick={() => navigate('/materials/new')}>
            Material baru
          </Button>
          <Button icon={Plus} onClick={() => navigate('/events/new')}>
            Acara baru
          </Button>
          <Button icon={Plus} onClick={() => navigate('/projects/new')}>
            Proyek baru
          </Button>
          <Button icon={Plus} onClick={() => navigate('/careers/new')}>
            Lowongan baru
          </Button>
        </>
      }
    >
      <LayerCard className="mb-6 grid gap-px overflow-hidden bg-kumo-hairline p-0 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((t) => (
          <button
            key={t.label}
            onClick={() => navigate(t.to)}
            className="group flex flex-col items-start justify-start bg-kumo-base p-5 text-left transition hover:bg-kumo-tint"
          >
            <span className="flex items-center gap-2 text-sm text-kumo-subtle">
              <t.icon size={16} /> {t.label}
            </span>
            <span className="mt-2 block text-[28px] font-semibold tabular-nums text-kumo-strong">{t.value ?? '-'}</span>
            <span className="text-xs text-kumo-subtle">{t.sub}</span>
          </button>
        ))}
      </LayerCard>

      <LayerCard className="p-0">
        <LayerCard.Secondary>Pengaturan halaman</LayerCard.Secondary>
        <LayerCard.Primary className="p-0">
          <ul className="divide-y divide-kumo-hairline">
            {PAGES.map((p) => {
              const st = s?.pages.find((x) => x.key === p.key)
              return (
                <li key={p.key}>
                  <button onClick={() => navigate(p.to)} className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-kumo-tint">
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-kumo-strong">{p.label}</span>
                      <span className="block truncate text-xs text-kumo-subtle">{p.where}</span>
                    </span>
                    {st && (st.saved ? <StateBadge state={st.live ? 'published' : 'draft'} dirty={st.dirty} /> : <span className="text-xs text-kumo-subtle">Belum disimpan</span>)}
                    <CaretRight size={14} className="shrink-0 text-kumo-subtle" />
                  </button>
                </li>
              )
            })}
          </ul>
        </LayerCard.Primary>
      </LayerCard>
    </Page>
  )
}
