import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Empty, LinkButton, Loader } from '@cloudflare/kumo'
import { ArrowLeft } from '@phosphor-icons/react'
import { blankMaterial, CENTER, SPEC_KEYS, slugify, tx, type Lang, type MaterialContent, type SpecKey, type Tx } from '../../../shared/content'
import { materialIssues, SPEC_LABEL } from '../../../shared/checklist'
import { Chip } from '../components/Chip'
import { EditLangProvider, FieldShell, LangTabs, Section, SlugField, TxField } from '../components/Fields'
import { LeaveDialog } from '../components/LeaveDialog'
import { SuggestContext } from '../components/MediaPicker'
import { PhotoList } from '../components/PhotoList'
import { PublishPanel } from '../components/PublishPanel'
import { StateBadge } from '../components/StateBadge'
import { Page } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { useBrands, useGroups } from '../lib/catalogue'
import { mutate } from '../lib/useFetch'
import { useRecordEditor } from '../lib/useRecordEditor'

/* One piece of the showroom, in the order of its page on the website. /materials/new opens a blank one. */
export default function MaterialEditorPage() {
  const { id } = useParams()
  return <MaterialEditor key={id} id={id} />
}

function MaterialEditor({ id }: { id: string | undefined }) {
  const navigate = useNavigate()
  const brands = useBrands()
  const groups = useGroups()
  const { ready, liveSlugs } = brands
  const { page } = groups
  const check = useCallback(
    // until the brands and the live page are here, neither can be called missing
    (m: MaterialContent) => materialIssues(m, page ?? null, ready ? liveSlugs : [m.brand]).filter((i) => page !== undefined || i.field !== 'group'),
    [page, ready, liveSlugs],
  )
  const e = useRecordEditor<MaterialContent>('material', id, blankMaterial, check)
  const [lang, setLang] = useState<Lang>('id')
  const [slugTouched, setSlugTouched] = useState(!e.isNew)
  const d = e.draft
  const trashed = e.meta?.state === 'trashed'

  if (e.error)
    return (
      <Page title="Material" aside={false}>
        <Empty title="Material tidak bisa dibuka" description={e.error.message} contents={<LinkButton href="/materials" icon={ArrowLeft}>Kembali ke daftar</LinkButton>} />
      </Page>
    )
  if (!d)
    return (
      <div className="grid place-items-center py-32">
        <Loader size="lg" />
      </div>
    )

  const set = <K extends keyof MaterialContent>(k: K, v: MaterialContent[K]) => e.update((x) => ({ ...x, [k]: v }))
  const locked = !!e.meta?.published
  const name = d.title.id || d.title.en
  // the address follows the name until it is set by hand, and never once published
  const setTitle = (t: Tx) => e.update((x) => ({ ...x, title: t, ...(slugTouched || locked ? {} : { slug: slugify(t.id || t.en) }) }))
  const spec = (k: SpecKey, v: Tx) => e.update((x) => ({ ...x, specs: { ...x.specs, [k]: v } }))
  const site = `${PUBLIC_SITE}/id/materials`

  return (
    <EditLangProvider value={{ lang, setLang }}>
      <SuggestContext.Provider value={{ owner: name, group: 'Material' }}>
        <Page
          wide
          responsiveAside
          sticky
          title={name || 'Material baru'}
          pill={e.meta && <StateBadge state={e.meta.state} dirty={!!e.meta.dirty || e.unsaved} />}
          back={{ label: 'Material', href: '/materials' }}
          tabs={<LangTabs lang={lang} setLang={setLang} />}
          aside={
            <PublishPanel
              kind="material"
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
              onStateChange={(s, at) => (e.setState(s, at ? { published_at: at, dirty: 0, published: d } : {}), mutate('/materials'))}
              onRemoved={() => navigate('/materials')}
            />
          }
        >
          {trashed && <p className="rounded-lg bg-kumo-recessed px-4 py-3 text-sm text-kumo-default ring-1 ring-kumo-line">Ada di Trash. Pulihkan untuk mengedit.</p>}
          <div className={`grid gap-6 ${trashed ? 'opacity-60' : ''}`} inert={trashed}>
            <Section n={1} title="Dasar" description="Nama, alamat halaman, brand, dan kelompoknya." where="Kartu material dan halaman detail" href={site}>
              <TxField field="title" label="Nama material" required max={120} value={d.title} onChange={setTitle} />
              <SlugField
                field="slug"
                label="Alamat halaman"
                prefix="/materials/"
                value={d.slug}
                locked={locked}
                hint="Terisi otomatis dari nama. Alamat ini juga yang dipakai di stiker NFC dan QR code, jadi dikunci setelah di-publish."
                onChange={(v) => (setSlugTouched(true), set('slug', v))}
              />
              <FieldShell field="brand" label="Brand" hint="Material tampil di halaman brand yang dipilih.">
                <div className="flex flex-wrap gap-2">
                  {brands.choices([d.brand]).map((b) => (
                    <Chip key={b.slug} on={d.brand === b.slug} onClick={() => set('brand', b.slug)}>
                      {b.title}
                      {b.state !== 'published' && <span className="opacity-70"> · tidak tayang</span>}
                    </Chip>
                  ))}
                  <Chip on={!d.brand} onClick={() => set('brand', '')}>
                    Tanpa brand
                  </Chip>
                </div>
              </FieldShell>
              <FieldShell field="group" label="Kelompok material" required hint={'Daftarnya diatur di Halaman Brand & Material.'}>
                <div className="flex flex-wrap gap-2">
                  {groups.choices.map((g) => (
                    <Chip key={g.key} on={d.group === g.key} onClick={() => set('group', g.key)}>
                      {g.label[lang] || g.label.id || g.key}
                    </Chip>
                  ))}
                  {d.group && groups.page !== undefined && !groups.choices.some((g) => g.key === d.group) && (
                    <Chip on onClick={() => set('group', '')}>
                      {groups.labelOf(d.group)} <span className="opacity-70"> · belum tayang</span>
                    </Chip>
                  )}
                </div>
              </FieldShell>
            </Section>

            <Section n={2} title="Teks" description="Isi dalam Bahasa Indonesia dan English (tab di atas)." where="Halaman detail">
              <TxField field="text" label="Deskripsi singkat" required multiline max={600} hint="Pembuka halaman. Juga tampil saat link dibagikan dan di hasil pencarian." value={d.text} onChange={(v) => set('text', v)} />
              <TxField field="story" label="Cerita lengkap" multiline hint="Opsional. Baris kosong memisahkan paragraf. Teks ini juga yang dibacakan tombol dengarkan." value={d.story} onChange={(v) => set('story', v)} />
            </Section>

            <Section n={3} title="Spesifikasi" description="Semua opsional. Yang kosong tidak ditampilkan; kalau semua kosong, website menampilkan teks “spesifikasi menyusul” dari Halaman Brand & Material." where="Daftar spesifikasi di halaman detail">
              {SPEC_KEYS.map((k) => (
                <TxField key={k} field={`specs.${k}`} label={SPEC_LABEL[k]} max={400} value={d.specs[k]} onChange={(v) => spec(k, v)} />
              ))}
            </Section>

            <Section n={4} title="Foto" description="Foto pertama menjadi sampul. Seret untuk mengubah urutan. Teks alternatif wajib hanya untuk sampul; foto lain yang kosong diberi nama otomatis." where="Kartu material dan galeri di halaman detail">
              <PhotoList
                field="photos"
                noun="foto material"
                first="Sampul"
                optionalAlt
                value={d.photos}
                make={(photo) => ({ id: photo, alt: tx(), focus: { ...CENTER } })}
                onChange={(v) => set('photos', v)}
              />
            </Section>
          </div>
          <LeaveDialog editor={e} />
        </Page>
      </SuggestContext.Provider>
    </EditLangProvider>
  )
}
