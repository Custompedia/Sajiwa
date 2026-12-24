import { useState } from 'react'
import { Empty, LinkButton, Loader } from '@cloudflare/kumo'
import { ArrowLeft } from '@phosphor-icons/react'
import { assignGroupKeys, tx, type Lang, type MaterialsPage } from '../../../shared/content'
import { materialsPageIssues } from '../../../shared/checklist'
import { EditLangProvider, LangTabs, Section, TxField } from '../components/Fields'
import { LeaveDialog } from '../components/LeaveDialog'
import { SuggestContext } from '../components/MediaPicker'
import { PreviewDialog } from '../components/PreviewDialog'
import { PagePublishPanel } from '../components/PublishPanel'
import { Repeater } from '../components/Repeater'
import { SaveBar } from '../components/SaveBar'
import { Page } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { useBrands, useMaterials } from '../lib/catalogue'
import { ago } from '../lib/format'
import { usePageEditor } from '../lib/usePageEditor'

// a new group has no key until the page is saved, which Publish does first: check the page as it will be saved
const issuesOf = (p: MaterialsPage) => materialsPageIssues(assignGroupKeys(p))

const MESSAGES: { key: keyof MaterialsPage['messages']; label: string; hint: string }[] = [
  { key: 'catalogue', label: 'Minta e-katalog (halaman Brand & Material)', hint: 'Tombol di bagian penutup halaman Brand & Material.' },
  { key: 'product', label: 'Tanya material', hint: 'Tulis {product} di tempat nama material. Link halamannya ditambahkan otomatis.' },
  { key: 'sample', label: 'Minta sampel', hint: 'Tulis {product} di tempat nama material.' },
  { key: 'visit', label: 'Jadwalkan kunjungan', hint: 'Tulis {product} di tempat nama material.' },
  { key: 'brand', label: 'Tanya brand', hint: 'Untuk brand yang punya e-katalog. Tulis {brand} di tempat nama brand.' },
  { key: 'brandCatalogue', label: 'Minta e-katalog brand', hint: 'Untuk brand yang belum punya e-katalog. Tulis {brand} di tempat nama brand.' },
]

/* Pengaturan Halaman Brand & Material: SEO, the page's texts, the groups of materials, WhatsApp texts, and the brands part of the home page. */
export default function MaterialsSettings() {
  const p = usePageEditor<MaterialsPage>('materials', issuesOf)
  const brands = useBrands()
  const materials = useMaterials()
  const [lang, setLang] = useState<Lang>('id')

  if (p.error && !p.record)
    return (
      <Page title="Halaman Brand & Material" aside={false}>
        <Empty title="Pengaturan tidak bisa dibuka" description={p.error.message} contents={<LinkButton href="/materials" icon={ArrowLeft}>Kembali ke Material</LinkButton>} />
      </Page>
    )
  const d = p.draft
  if (!d || !p.record)
    return (
      <div className="grid place-items-center py-32">
        <Loader size="lg" />
      </div>
    )

  const set = (v: Partial<MaterialsPage>) => p.update((x) => ({ ...x, ...v }))
  const meta = (v: Partial<MaterialsPage['meta']>) => p.update((x) => ({ ...x, meta: { ...x.meta, ...v } }))
  const closing = (v: Partial<MaterialsPage['closing']>) => p.update((x) => ({ ...x, closing: { ...x.closing, ...v } }))
  const messages = (v: Partial<MaterialsPage['messages']>) => p.update((x) => ({ ...x, messages: { ...x.messages, ...v } }))
  const home = (v: Partial<MaterialsPage['home']>) => p.update((x) => ({ ...x, home: { ...x.home, ...v } }))
  const site = `${PUBLIC_SITE}/id/materials`

  // a group in use cannot be removed here (the Worker refuses it too)
  const usedBy = (key: string) => {
    const titles = [...brands.items, ...materials.items].filter((i) => i.grp === key).map((i) => i.title)
    return titles.length ? `Masih dipakai: ${titles.slice(0, 5).join(', ')}${titles.length > 5 ? ` dan ${titles.length - 5} lainnya` : ''}` : null
  }

  return (
    <EditLangProvider value={{ lang, setLang }}>
      <SuggestContext.Provider value={{ owner: 'Halaman Brand & Material', group: 'Material' }}>
        <Page
          wide
          responsiveAside
          sticky
          title="Halaman Brand & Material"
          description="Teks halaman Brand & Material, kelompok material, pesan WhatsApp, dan bagian brand di Beranda."
          back={{ label: 'Material', href: '/materials' }}
          tabs={<LangTabs lang={lang} setLang={setLang} />}
          aside={
            <PagePublishPanel
              pageKey="materials"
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

            <Section n={2} title="Pembuka" description="Bagian paling atas halaman. Tulis *kata* untuk huruf miring." where="Atas halaman Brand & Material" href={site}>
              <TxField field="title" label="Judul" required max={80} value={d.title} onChange={(title) => set({ title })} />
              <TxField field="text" label="Paragraf" required multiline max={600} value={d.text} onChange={(text) => set({ text })} />
            </Section>

            <Section n={3} title="Penutup" description="Ajakan meminta e-katalog di bawah daftar brand." where="Bawah halaman Brand & Material" href={site}>
              <TxField field="closing.title" label="Judul" required max={160} value={d.closing.title} onChange={(title) => closing({ title })} />
              <TxField field="closing.text" label="Teks" required multiline max={600} value={d.closing.text} onChange={(text) => closing({ text })} />
              <TxField field="closing.cta" label="Teks tombol" required max={60} value={d.closing.cta} onChange={(cta) => closing({ cta })} />
            </Section>

            <Section n={4} title="Kelompok material" description="Pilihan kelompok di editor Brand dan Material. Kelompok yang masih dipakai tidak bisa dihapus. Kelompok baru bisa dipilih setelah halaman ini di-publish." where="Kartu material, halaman detail, dan daftar brand">
              <Repeater
                field="groups"
                items={d.groups}
                onChange={(groups) => set({ groups })}
                blank={() => ({ key: '', label: tx() })}
                add="Tambah kelompok"
                max={20}
                title={(g, i) => g.label[lang] || `Kelompok ${i + 1}`}
                locked={(g) => (g.key ? usedBy(g.key) : null)}
                render={(g, put, i) => <TxField field={`groups.${i}.label`} label="Nama kelompok" max={80} value={g.label} onChange={(label) => put({ ...g, label })} />}
              />
            </Section>

            <Section n={5} title="Halaman detail material" where="Halaman setiap material">
              <TxField field="onRequest" label="Teks saat belum ada spesifikasi" required multiline max={400} value={d.onRequest} onChange={(onRequest) => set({ onRequest })} />
            </Section>

            <Section n={6} title="Pesan WhatsApp" description="Pesan yang sudah terisi saat pengunjung menekan tombol WhatsApp.">
              {MESSAGES.map((m) => (
                <TxField key={m.key} field={`messages.${m.key}`} label={m.label} required multiline max={400} hint={m.hint} value={d.messages[m.key]} onChange={(v) => messages({ [m.key]: v })} />
              ))}
            </Section>

            <Section n={7} title="Bagian brand di Beranda" where="Beranda" href={`${PUBLIC_SITE}/id`}>
              <TxField field="home.title" label="Judul" required max={80} value={d.home.title} onChange={(title) => home({ title })} />
              <TxField field="home.stat" label="Teks setelah jumlah brand" required max={80} hint="Jumlahnya dihitung otomatis dari brand yang tayang." value={d.home.stat} onChange={(stat) => home({ stat })} />
              <div className="grid gap-5 sm:grid-cols-2">
                <TxField field="home.cta" label="Tombol ke semua brand" required max={60} value={d.home.cta} onChange={(cta) => home({ cta })} />
                <TxField field="home.itemCta" label="Link di tiap brand" required max={60} value={d.home.itemCta} onChange={(itemCta) => home({ itemCta })} />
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
