import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Empty, LinkButton, Loader, Switch } from '@cloudflare/kumo'
import { ArrowLeft } from '@phosphor-icons/react'
import { PROJECT_VIDEOS } from '../../../shared/catalogue'
import { blankProject, CENTER, slugify, tx, type Lang, type Photo, type ProjectContent, type Tx } from '../../../shared/content'
import { projectIssues } from '../../../shared/checklist'
import { Chip } from '../components/Chip'
import { EditLangProvider, FieldShell, LangTabs, Section, SlugField, TextField, TxField } from '../components/Fields'
import { LeaveDialog } from '../components/LeaveDialog'
import { SuggestContext } from '../components/MediaPicker'
import { PhotoList } from '../components/PhotoList'
import { PublishPanel } from '../components/PublishPanel'
import { StateBadge } from '../components/StateBadge'
import { Thumb } from '../components/Thumb'
import { Page } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { useBrands, useMaterials } from '../lib/catalogue'
import { mutate } from '../lib/useFetch'
import { useRecordEditor } from '../lib/useRecordEditor'

/* One project, in the order of its page on the website. /projects/new opens a blank one. */
export default function ProjectEditorPage() {
  const { id } = useParams()
  return <ProjectEditor key={id} id={id} />
}

/** Choices that pointed at a photo or brand that is no longer there go back to automatic. */
function tidy(p: ProjectContent): ProjectContent {
  const has = (id: string | undefined) => p.photos.some((x) => x.id === id)
  return {
    ...p,
    covers: Object.fromEntries(Object.entries(p.covers).filter(([b, id]) => p.brands.includes(b) && has(id))),
    videoBeside: has(p.videoBeside) ? p.videoBeside : '',
  }
}

function ProjectEditor({ id }: { id: string | undefined }) {
  const navigate = useNavigate()
  const brands = useBrands()
  const materials = useMaterials()
  const { ready, liveSlugs } = brands
  const check = useCallback((p: ProjectContent) => projectIssues(p, ready ? liveSlugs : p.brands), [ready, liveSlugs])
  const e = useRecordEditor<ProjectContent>('project', id, blankProject, check)
  const [lang, setLang] = useState<Lang>('id')
  const [slugTouched, setSlugTouched] = useState(!e.isNew)
  const d = e.draft
  const trashed = e.meta?.state === 'trashed'

  if (e.error)
    return (
      <Page title="Proyek" aside={false}>
        <Empty title="Proyek tidak bisa dibuka" description={e.error.message} contents={<LinkButton href="/projects" icon={ArrowLeft}>Kembali ke daftar</LinkButton>} />
      </Page>
    )
  if (!d)
    return (
      <div className="grid place-items-center py-32">
        <Loader size="lg" />
      </div>
    )

  const set = <K extends keyof ProjectContent>(k: K, v: ProjectContent[K]) => e.update((x) => ({ ...x, [k]: v }))
  const locked = !!e.meta?.published
  const name = d.title.id || d.title.en
  // the address follows the name until it is set by hand, and never once published
  const setTitle = (t: Tx) => e.update((x) => ({ ...x, title: t, ...(slugTouched || locked ? {} : { slug: slugify(t.id || t.en) }) }))
  const toggleBrand = (b: string) => e.update((x) => tidy({ ...x, brands: x.brands.includes(b) ? x.brands.filter((y) => y !== b) : [...x.brands, b] }))
  const setCover = (b: string, photo: string) =>
    e.update((x) => {
      const { [b]: _, ...rest } = x.covers
      return { ...x, covers: photo ? { ...rest, [b]: photo } : rest }
    })
  const page = `${PUBLIC_SITE}/id/projects`

  return (
    <EditLangProvider value={{ lang, setLang }}>
      <SuggestContext.Provider value={{ owner: name, group: 'Proyek' }}>
        <Page
          wide
          responsiveAside
          sticky
          title={name || 'Proyek baru'}
          pill={e.meta && <StateBadge state={e.meta.state} dirty={!!e.meta.dirty || e.unsaved} />}
          back={{ label: 'Proyek', href: '/projects' }}
          tabs={<LangTabs lang={lang} setLang={setLang} />}
          aside={
            <PublishPanel
              kind="project"
              id={e.meta?.id ?? null}
              title={name || 'Tanpa nama'}
              slug={e.meta?.slug ?? d.slug}
              state={e.meta?.state ?? 'draft'}
              dirty={!!e.meta?.dirty}
              isNew={e.isNew}
              unsaved={e.unsaved}
              saving={e.saving}
              savedAt={e.savedAt}
              saveError={e.saveError}
              issues={e.issues}
              publishedAt={e.meta?.published_at ?? null}
              onSave={() => e.save()}
              onStateChange={(s, at) => (e.setState(s, at ? { published_at: at, dirty: 0, published: d } : {}), mutate('/projects'))}
              onRemoved={() => navigate('/projects')}
            />
          }
        >
          {trashed && <p className="rounded-lg bg-kumo-recessed px-4 py-3 text-sm text-kumo-default ring-1 ring-kumo-line">Ada di Trash. Pulihkan untuk mengedit.</p>}
          <div className={`grid gap-6 ${trashed ? 'opacity-60' : ''}`} inert={trashed}>
            <Section n={1} title="Dasar" description="Nama, alamat halaman, dan brand yang dipakai." where="Kartu proyek dan halaman detail" href={page}>
              <TxField field="title" label="Nama proyek" required max={120} value={d.title} onChange={setTitle} />
              <SlugField
                field="slug"
                label="Alamat halaman"
                prefix="/projects/"
                value={d.slug}
                locked={locked}
                hint="Terisi otomatis dari nama. Setelah di-publish, alamat dikunci."
                onChange={(v) => (setSlugTouched(true), set('slug', v))}
              />
              <FieldShell field="brands" label="Brand" required hint="Proyek tampil di bab setiap brand yang dipilih. Yang dipilih pertama menjadi brand utama.">
                <div className="flex flex-wrap gap-2">
                  {brands.choices(d.brands).map(({ slug: b, title, state }) => (
                    <Chip key={b} on={d.brands.includes(b)} onClick={() => toggleBrand(b)}>
                      {title}
                      {state !== 'published' && <span className="opacity-70"> · tidak tayang</span>}
                      {d.brands.length > 1 && d.brands[0] === b && <span className="opacity-70"> · utama</span>}
                    </Chip>
                  ))}
                </div>
              </FieldShell>
              <Switch label="Tampil di Beranda" checked={d.featured} onCheckedChange={(on) => set('featured', on)} />
            </Section>

            <Section n={2} title="Teks" description="Isi dalam Bahasa Indonesia dan English (tab di atas)." where="Kartu proyek dan halaman detail" href={page}>
              <TxField field="scope" label="Pekerjaan" required max={160} hint="Beberapa kata tentang yang dikerjakan, misalnya “Pintu kayu dan panel dinding”." value={d.scope} onChange={(v) => set('scope', v)} />
              <TxField field="text" label="Deskripsi" required multiline max={1200} hint="Beberapa kalimat. Juga tampil saat link dibagikan dan di hasil pencarian." value={d.text} onChange={(v) => set('text', v)} />
            </Section>

            <Section n={3} title="Fakta" description="Semua opsional. Yang kosong tidak ditampilkan." where="Daftar fakta di halaman detail">
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField field="place" label="Lokasi" placeholder="Semarang" value={d.place} onChange={(v) => set('place', v)} />
                <TextField
                  field="capacity"
                  label="Kapasitas pemanas air (liter)"
                  placeholder="80"
                  hint="Untuk proyek Daalderop."
                  value={d.capacity ? String(d.capacity) : ''}
                  onChange={(v) => set('capacity', Number(v.replace(/\D/g, '').slice(0, 4)))}
                />
              </div>
              <TxField field="spec" label="Spesifikasi" max={300} hint="Misalnya jenis veneer atau finishing. Isi kedua bahasa, atau kosongkan keduanya." value={d.spec} onChange={(v) => set('spec', v)} />
              <FieldShell field="products" label="Material yang dipakai" hint="Pilih kalau memang terlihat di foto. Material yang tidak tayang tidak ditampilkan di website.">
                <div className="flex flex-wrap gap-2">
                  {materials.choices(d.products).map((m) => {
                    const on = d.products.includes(m.slug)
                    return (
                      <Chip key={m.slug} small on={on} onClick={() => set('products', on ? d.products.filter((s) => s !== m.slug) : [...d.products, m.slug])}>
                        {m.title}
                        {m.state !== 'published' && <span className="opacity-70"> · tidak tayang</span>}
                      </Chip>
                    )
                  })}
                </div>
              </FieldShell>
            </Section>

            <Section
              n={4}
              title="Foto"
              description="Foto pertama menjadi sampul. Seret untuk mengubah urutan. Teks alternatif wajib hanya untuk sampul; foto lain yang kosong otomatis bernama “Foto 2, nama proyek”."
              where="Kartu proyek dan halaman detail"
            >
              <PhotoList
                field="photos"
                noun="foto proyek"
                first="Sampul"
                optionalAlt
                value={d.photos}
                make={(photo) => ({ id: photo, alt: tx(), focus: { ...CENTER } })}
                onChange={(v) => e.update((x) => tidy({ ...x, photos: v }))}
              />
              {d.brands.length > 1 &&
                d.photos.length > 1 &&
                d.brands.map((b) => (
                  <PhotoChoice key={b} label={`Sampul di bab ${brands.nameOf(b)}`} auto="Sampul utama" photos={d.photos} value={d.covers[b] ?? ''} onChange={(photo) => setCover(b, photo)} />
                ))}
            </Section>

            {PROJECT_VIDEOS.includes(d.slug) && (
              <Section n={5} title="Video" description="Video tanpa suara milik proyek ini. Mengunggah video baru belum bisa dari admin." where="Sampul halaman detail, dan kartu proyek saat disorot">
                <Switch label="Putar video" checked={d.video} onCheckedChange={(on) => set('video', on)} />
                {d.video && <PhotoChoice label="Foto di samping video" auto="Otomatis" photos={d.photos} value={d.videoBeside} onChange={(photo) => set('videoBeside', photo)} />}
              </Section>
            )}
          </div>
          <LeaveDialog editor={e} />
        </Page>
      </SuggestContext.Provider>
    </EditLangProvider>
  )
}

/** One of the project's own photos, or `auto` ('') to let the website choose. */
function PhotoChoice({ label, auto, photos, value, onChange }: { label: string; auto: string; photos: Photo[]; value: string; onChange: (id: string) => void }) {
  const chosen = photos.findIndex((p) => p.id === value)
  return (
    <FieldShell label={label} hint={chosen < 0 ? undefined : `Terpilih: foto ${chosen + 1}.`}>
      <div className="flex gap-2 overflow-x-auto p-0.5 pb-2">
        <button
          type="button"
          aria-pressed={!value}
          onClick={() => onChange('')}
          className={`grid h-16 w-24 shrink-0 place-items-center rounded-md bg-kumo-recessed px-2 text-center text-xs text-kumo-default ring-2 transition ${value ? 'ring-transparent hover:ring-kumo-fill' : 'ring-kumo-brand'}`}
        >
          {auto}
        </button>
        {photos.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-label={`Foto ${i + 1}`}
            aria-pressed={value === p.id}
            onClick={() => onChange(p.id)}
            className={`relative shrink-0 overflow-hidden rounded-md ring-2 transition ${value === p.id ? 'ring-kumo-brand' : 'ring-transparent hover:ring-kumo-fill'}`}
          >
            <Thumb id={p.id} className="h-16 w-20" />
            <span className="absolute left-1 top-1 rounded bg-black/60 px-1 text-[11px] font-semibold text-white">{i + 1}</span>
          </button>
        ))}
      </div>
    </FieldShell>
  )
}
