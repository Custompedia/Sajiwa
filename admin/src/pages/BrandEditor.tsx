import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Empty, LinkButton, Loader } from '@cloudflare/kumo'
import { ArrowLeft } from '@phosphor-icons/react'
import { blankBrand, slugify, tx, type BrandContent, type Lang } from '../../../shared/content'
import { brandIssues } from '../../../shared/checklist'
import { Chip } from '../components/Chip'
import { EditLangProvider, FieldShell, LangTabs, Section, SlugField, TextField, TxField } from '../components/Fields'
import { FileSlot } from '../components/FileSlot'
import { FramedPhotoField } from '../components/FocusField'
import { LeaveDialog } from '../components/LeaveDialog'
import { LogoSlot } from '../components/LogoSlot'
import { SuggestContext } from '../components/MediaPicker'
import { PhotoList } from '../components/PhotoList'
import { PublishPanel } from '../components/PublishPanel'
import { Repeater } from '../components/Repeater'
import { StateBadge } from '../components/StateBadge'
import { Page } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { useGroups } from '../lib/catalogue'
import { mutate } from '../lib/useFetch'
import { useRecordEditor } from '../lib/useRecordEditor'

/* One brand, in the order of its page on the website. /brands/new opens a blank one. */
export default function BrandEditorPage() {
  const { id } = useParams()
  return <BrandEditor key={id} id={id} />
}

function BrandEditor({ id }: { id: string | undefined }) {
  const navigate = useNavigate()
  const groups = useGroups()
  const { page } = groups
  // until the live page is here, the group cannot be called missing
  const check = useCallback((b: BrandContent) => brandIssues(b, page ?? null).filter((i) => page !== undefined || i.field !== 'group'), [page])
  const e = useRecordEditor<BrandContent>('brand', id, blankBrand, check)
  const [lang, setLang] = useState<Lang>('id')
  const [slugTouched, setSlugTouched] = useState(!e.isNew)
  const d = e.draft
  const trashed = e.meta?.state === 'trashed'

  if (e.error)
    return (
      <Page title="Brand" aside={false}>
        <Empty title="Brand tidak bisa dibuka" description={e.error.message} contents={<LinkButton href="/brands" icon={ArrowLeft}>Kembali ke daftar</LinkButton>} />
      </Page>
    )
  if (!d)
    return (
      <div className="grid place-items-center py-32">
        <Loader size="lg" />
      </div>
    )

  const set = <K extends keyof BrandContent>(k: K, v: BrandContent[K]) => e.update((x) => ({ ...x, [k]: v }))
  const locked = !!e.meta?.published
  const name = d.name
  // the address follows the name until it is set by hand, and never once published
  const setName = (v: string) => e.update((x) => ({ ...x, name: v.slice(0, 60), ...(slugTouched || locked ? {} : { slug: slugify(v) }) }))
  const list = `${PUBLIC_SITE}/id/materials`

  return (
    <EditLangProvider value={{ lang, setLang }}>
      <SuggestContext.Provider value={{ owner: name, group: 'Brand' }}>
        <Page
          wide
          responsiveAside
          sticky
          title={name || 'Brand baru'}
          pill={e.meta && <StateBadge state={e.meta.state} dirty={!!e.meta.dirty || e.unsaved} />}
          back={{ label: 'Brand', href: '/brands' }}
          tabs={<LangTabs lang={lang} setLang={setLang} />}
          aside={
            <PublishPanel
              kind="brand"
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
              onStateChange={(s, at) => (e.setState(s, at ? { published_at: at, dirty: 0, published: d } : {}), mutate('/brands'))}
              onRemoved={() => navigate('/brands')}
            />
          }
        >
          {trashed && <p className="rounded-lg bg-kumo-recessed px-4 py-3 text-sm text-kumo-default ring-1 ring-kumo-line">Ada di Trash. Pulihkan untuk mengedit.</p>}
          <div className={`grid gap-6 ${trashed ? 'opacity-60' : ''}`} inert={trashed}>
            <Section n={1} title="Dasar" description="Nama, alamat halaman, dan kelompok materialnya." where="Daftar brand dan halaman brand" href={list}>
              <TextField field="name" label="Nama brand" required value={d.name} onChange={setName} />
              <SlugField
                field="slug"
                label="Alamat halaman"
                prefix="/brands/"
                value={d.slug}
                locked={locked}
                hint="Terisi otomatis dari nama. Setelah di-publish, alamat dikunci."
                onChange={(v) => (setSlugTouched(true), set('slug', v))}
              />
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
              <TxField field="category" label="Kategori" required max={80} hint="Beberapa kata di bawah nama, misalnya “Pintu dan jendela aluminium”." value={d.category} onChange={(v) => set('category', v)} />
            </Section>

            <Section n={2} title="Teks" description="Isi dalam Bahasa Indonesia dan English (tab di atas)." where="Halaman brand, daftar brand, dan Beranda">
              <TxField field="about" label="Penjelasan" required multiline max={2000} hint="Kalimat pertama harus bisa berdiri sendiri: kalimat itu yang tampil di Beranda dan hasil pencarian." value={d.about} onChange={(v) => set('about', v)} />
              <TxField field="origin" label="Asal" max={120} hint="Opsional, misalnya negara atau pembuatnya." value={d.origin} onChange={(v) => set('origin', v)} />
              <TxField field="collections" label="Seri" multiline max={400} hint="Opsional. Nama-nama seri atau koleksinya." value={d.collections} onChange={(v) => set('collections', v)} />
            </Section>

            <Section n={3} title="Foto dan logo" where="Daftar brand, halaman brand, dan Beranda">
              <FramedPhotoField field="photo" label="Foto brand" crop="3 / 2" slot="aspect-[3/2]" altOptional="Opsional. Kosong = nama brand." value={d.photo} onChange={(v) => set('photo', v)} />
              <LogoSlot field="logo" value={d.logo.id} onChange={(logo) => set('logo', { id: logo, alt: tx() })} />
            </Section>

            <Section n={4} title="Contoh material" description="Opsional. Foto contoh warna atau tekstur, masing-masing dengan namanya." where="Daftar brand dan halaman brand">
              <PhotoList field="swatches" noun="foto contoh material" named value={d.swatches} onChange={(v) => set('swatches', v)} />
              <TxField field="more" label="Catatan di bawah contoh material" max={300} hint="Opsional, misalnya pilihan lain yang ada di katalog." value={d.more} onChange={(v) => set('more', v)} />
            </Section>

            <Section n={5} title="E-katalog" description="File PDF yang bisa diunduh pengunjung. Tanpa e-katalog, website menampilkan tombol untuk memintanya lewat WhatsApp." where="Halaman brand dan halaman material brand ini">
              <Repeater
                field="catalogues"
                items={d.catalogues}
                onChange={(v) => set('catalogues', v)}
                blank={() => ({ file: '', name: '', label: tx() })}
                add="Tambah e-katalog"
                max={6}
                title={(k, i) => k.label[lang] || k.name || `E-katalog ${i + 1}`}
                render={(k, _put, i) => (
                  <>
                    <FileSlot
                      field={`catalogues.${i}`}
                      value={k}
                      // an upload may finish after another change: put it in the newest draft
                      onChange={(file) => e.update((x) => ({ ...x, catalogues: x.catalogues.map((y, j) => (j === i ? { ...y, file: file.file, name: file.name } : y)) }))}
                    />
                    <TxField
                      field={`catalogues.${i}.label`}
                      label="Nama e-katalog"
                      max={80}
                      required={d.catalogues.length > 1}
                      hint={d.catalogues.length > 1 ? 'Membedakan tombol unduhnya, misalnya “Portofolio”.' : 'Boleh kosong kalau hanya ada satu.'}
                      value={k.label}
                      onChange={(label) => set('catalogues', d.catalogues.map((y, j) => (j === i ? { ...y, label } : y)))}
                    />
                  </>
                )}
              />
            </Section>
          </div>
          <LeaveDialog editor={e} />
        </Page>
      </SuggestContext.Provider>
    </EditLangProvider>
  )
}
