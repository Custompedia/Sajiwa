import { useCallback, useState } from 'react'
import { Empty, LinkButton, Loader } from '@cloudflare/kumo'
import { ArrowLeft } from '@phosphor-icons/react'
import { tx, type Lang, type ProjectsPage } from '../../../shared/content'
import { projectsPageIssues } from '../../../shared/checklist'
import { EditLangProvider, FieldShell, LangTabs, Section, TxField } from '../components/Fields'
import { FramedPhotoField } from '../components/FocusField'
import { LeaveDialog } from '../components/LeaveDialog'
import { SuggestContext } from '../components/MediaPicker'
import { PhotoList } from '../components/PhotoList'
import { PreviewDialog } from '../components/PreviewDialog'
import { PagePublishPanel } from '../components/PublishPanel'
import { SaveBar } from '../components/SaveBar'
import { Page } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { useBrands } from '../lib/catalogue'
import { ago } from '../lib/format'
import { usePageEditor } from '../lib/usePageEditor'

/* Pengaturan Halaman Proyek: SEO, hero, the opening, each brand's line and extra photos, and the projects part of the home page. */
export default function ProjectsSettings() {
  const { live, nameOf } = useBrands()
  const check = useCallback((x: ProjectsPage) => projectsPageIssues(x, Object.fromEntries(Object.keys(x.brands).map((b) => [b, nameOf(b)]))), [nameOf])
  const p = usePageEditor<ProjectsPage>('projects', check)
  const [lang, setLang] = useState<Lang>('id')

  if (p.error && !p.record)
    return (
      <Page title="Halaman Proyek" aside={false}>
        <Empty title="Pengaturan tidak bisa dibuka" description={p.error.message} contents={<LinkButton href="/projects" icon={ArrowLeft}>Kembali ke Proyek</LinkButton>} />
      </Page>
    )
  const d = p.draft
  if (!d || !p.record)
    return (
      <div className="grid place-items-center py-32">
        <Loader size="lg" />
      </div>
    )

  const meta = (v: Partial<ProjectsPage['meta']>) => p.update((x) => ({ ...x, meta: { ...x.meta, ...v } }))
  const hero = (v: Partial<ProjectsPage['hero']>) => p.update((x) => ({ ...x, hero: { ...x.hero, ...v } }))
  const opening = (v: Partial<ProjectsPage['opening']>) => p.update((x) => ({ ...x, opening: { ...x.opening, ...v } }))
  const partOf = (x: ProjectsPage, b: string) => x.brands[b] ?? { line: tx(), more: [] }
  const brand = (b: string, v: Partial<ProjectsPage['brands'][string]>) => p.update((x) => ({ ...x, brands: { ...x.brands, [b]: { ...partOf(x, b), ...v } } }))
  const home = (v: Partial<ProjectsPage['home']>) => p.update((x) => ({ ...x, home: { ...x.home, ...v } }))
  const site = `${PUBLIC_SITE}/id/projects`

  return (
    <EditLangProvider value={{ lang, setLang }}>
      <SuggestContext.Provider value={{ owner: 'Halaman Proyek', group: 'Proyek' }}>
        <Page
          wide
          responsiveAside
          sticky
          title="Halaman Proyek"
          description="Teks dan foto halaman Proyek, kalimat per brand, serta bagian proyek di Beranda."
          back={{ label: 'Proyek', href: '/projects' }}
          tabs={<LangTabs lang={lang} setLang={setLang} />}
          aside={
            <PagePublishPanel
              pageKey="projects"
              record={p.record}
              unsaved={p.unsaved}
              saving={p.saving}
              publishing={p.publishing}
              issues={p.issues}
              onSave={p.save}
              onPublish={p.publish}
              onPreview={() => void p.preview(lang)}
            />
          }
        >
          <div className="grid gap-6">
            <Section n={1} title="SEO" description="Judul tab browser dan teks di hasil pencarian Google." where="Tab browser dan Google">
              <TxField field="meta.title" label="Judul halaman" required max={120} value={d.meta.title} onChange={(title) => meta({ title })} />
              <TxField field="meta.description" label="Deskripsi" required multiline max={300} value={d.meta.description} onChange={(description) => meta({ description })} />
            </Section>

            <Section n={2} title="Hero" description="Bagian paling atas halaman. Tulis *kata* untuk huruf miring." where="Atas halaman Proyek" href={site}>
              <TxField field="hero.kicker" label="Label kecil" required max={80} value={d.hero.kicker} onChange={(kicker) => hero({ kicker })} />
              <TxField field="hero.title" label="Judul" required max={160} value={d.hero.title} onChange={(title) => hero({ title })} />
              <TxField field="hero.description" label="Deskripsi" required multiline max={400} value={d.hero.description} onChange={(description) => hero({ description })} />
              <FramedPhotoField field="hero.photo" label="Foto hero" slot="aspect-[16/9]" crop="16 / 9" value={d.hero.photo} onChange={(photo) => hero({ photo })} />
            </Section>

            <Section n={3} title="Pembuka" description="Judul besar dan paragraf di atas daftar brand. Tulis *kata* untuk huruf miring." where="Bagian hitam di bawah hero" href={site}>
              <TxField field="opening.kicker" label="Label kecil" required max={80} value={d.opening.kicker} onChange={(kicker) => opening({ kicker })} />
              <TxField field="opening.title" label="Judul" required max={160} value={d.opening.title} onChange={(title) => opening({ title })} />
              <TxField field="opening.text" label="Paragraf" required multiline max={600} value={d.opening.text} onChange={(text) => opening({ text })} />
            </Section>

            <Section
              n={4}
              title="Per brand"
              description="Satu kalimat pembuka per brand, dan foto karya lain yang tidak punya halaman proyek sendiri. Brand baru muncul di sini setelah tayang. Brand tanpa proyek yang tayang tidak ditampilkan."
              where="Bab setiap brand"
              href={site}
            >
              <TxField field="moreLabel" label="Label foto karya lain" max={80} value={d.moreLabel} onChange={(moreLabel) => p.update((x) => ({ ...x, moreLabel }))} />
              {live.map(({ slug: b, title }) => (
                <div key={b} className="grid gap-4 border-t border-kumo-hairline pt-5">
                  <h3 className="text-sm font-semibold text-kumo-strong">{title}</h3>
                  <TxField field={`brands.${b}.line`} label="Kalimat pembuka" multiline max={400} hint="Juga tampil di halaman detail proyek brand ini. Kosong = kalimat pertama dari penjelasan brand." value={partOf(d, b).line} onChange={(line) => brand(b, { line })} />
                  <FieldShell label="Foto karya lain" hint="Opsional. Teks alternatif yang kosong diisi otomatis.">
                    <PhotoList field={`brands.${b}.more`} noun={`foto karya lain ${title}`} optionalAlt value={partOf(d, b).more} onChange={(more) => brand(b, { more })} />
                  </FieldShell>
                </div>
              ))}
            </Section>

            <Section n={5} title="Bagian proyek di Beranda" description="Proyek yang muncul dipilih di tiap proyek (Tampil di Beranda)." where="Beranda" href={`${PUBLIC_SITE}/id`}>
              <TxField field="home.title" label="Judul" required max={80} value={d.home.title} onChange={(title) => home({ title })} />
              <TxField field="home.stat" label="Teks setelah jumlah proyek" required max={80} hint="Jumlahnya dihitung otomatis dari proyek yang tayang." value={d.home.stat} onChange={(stat) => home({ stat })} />
              <div className="grid gap-5 sm:grid-cols-2">
                <TxField field="home.cta" label="Tombol ke semua proyek" required max={60} value={d.home.cta} onChange={(cta) => home({ cta })} />
                <TxField field="home.itemCta" label="Link di tiap proyek" required max={60} value={d.home.itemCta} onChange={(itemCta) => home({ itemCta })} />
              </div>
            </Section>
          </div>
          <SaveBar dirty={p.unsaved} saving={p.saving} onSave={() => void p.save()} onUndo={p.undo} saved={p.record.saved ? `Tersimpan ${ago(p.record.updated_at)}` : 'Belum pernah disimpan'} />
          <LeaveDialog editor={p.leave} />
          <PreviewDialog url={p.previewUrl} onClose={p.closePreview} />
        </Page>
      </SuggestContext.Provider>
    </EditLangProvider>
  )
}
