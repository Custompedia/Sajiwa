import { useState } from 'react'
import { Button, Empty, LinkButton, Loader, Switch } from '@cloudflare/kumo'
import { ArrowDown, ArrowLeft, ArrowUp } from '@phosphor-icons/react'
import { APPLY_CHANNELS, assignKeys, tx, type CareersPage, type Lang, type TitledText } from '../../../shared/content'
import { careersPageIssues } from '../../../shared/checklist'
import { EditLangProvider, FieldShell, LangTabs, Section, TextField, TxField } from '../components/Fields'
import { FramedPhotoField } from '../components/FocusField'
import { LeaveDialog } from '../components/LeaveDialog'
import { SuggestContext } from '../components/MediaPicker'
import { PreviewDialog } from '../components/PreviewDialog'
import { PagePublishPanel } from '../components/PublishPanel'
import { Repeater } from '../components/Repeater'
import { SaveBar } from '../components/SaveBar'
import { Page } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { ago } from '../lib/format'
import { CHANNEL_LABEL } from '../lib/labels'
import type { ListItem } from '../lib/types'
import { useFetch } from '../lib/useFetch'
import { usePageEditor } from '../lib/usePageEditor'

// a new department or competency has no key until the page is saved, and saving (which Publish does first) gives it one:
// check the page as it will be saved, so the missing key does not block Publish
const careersIssues = (p: CareersPage) => careersPageIssues(assignKeys(p))

const titledBlank = (): TitledText => ({ title: tx(), text: tx() })

/** Title + text of one item (a mission, a benefit, a hiring step). */
function TitledFields({ field, value, onChange }: { field: string; value: TitledText; onChange: (v: TitledText) => void }) {
  return (
    <>
      <TxField field={`${field}.title`} label="Judul" max={200} value={value.title} onChange={(title) => onChange({ ...value, title })} />
      <TxField field={`${field}.text`} label="Teks" multiline max={1200} value={value.text} onChange={(text) => onChange({ ...value, text })} />
    </>
  )
}

/* Pengaturan Halaman Careers: every editorial text of the page, the IDEAS values, departments and how to apply. */
export default function CareersSettings() {
  const p = usePageEditor<CareersPage>('careers', careersIssues)
  const roles = useFetch<{ items: ListItem[] }>('/roles')
  const [lang, setLang] = useState<Lang>('id')

  // a failed reload must not take the form (and what was typed) away; the error screen is for a page that never opened
  if (p.error && !p.record)
    return (
      <Page title="Halaman Careers" aside={false}>
        <Empty title="Pengaturan tidak bisa dibuka" description={p.error.message} contents={<LinkButton href="/careers" icon={ArrowLeft}>Kembali ke Careers</LinkButton>} />
      </Page>
    )
  const d = p.draft
  if (!d || !p.record)
    return (
      <div className="grid place-items-center py-32">
        <Loader size="lg" />
      </div>
    )

  const meta = (v: Partial<CareersPage['meta']>) => p.update((x) => ({ ...x, meta: { ...x.meta, ...v } }))
  const hero = (v: Partial<CareersPage['hero']>) => p.update((x) => ({ ...x, hero: { ...x.hero, ...v } }))
  const intro = (v: Partial<CareersPage['intro']>) => p.update((x) => ({ ...x, intro: { ...x.intro, ...v } }))
  const values = (v: Partial<CareersPage['values']>) => p.update((x) => ({ ...x, values: { ...x.values, ...v } }))
  const benefits = (v: Partial<CareersPage['benefits']>) => p.update((x) => ({ ...x, benefits: { ...x.benefits, ...v } }))
  const process = (v: Partial<CareersPage['process']>) => p.update((x) => ({ ...x, process: { ...x.process, ...v } }))
  const openings = (v: Partial<CareersPage['openings']>) => p.update((x) => ({ ...x, openings: { ...x.openings, ...v } }))
  const open = (v: Partial<CareersPage['open']>) => p.update((x) => ({ ...x, open: { ...x.open, ...v } }))
  const apply = (v: Partial<CareersPage['apply']>) => p.update((x) => ({ ...x, apply: { ...x.apply, ...v } }))

  // what a role outside Trash still uses cannot be removed here (the Worker refuses it too)
  const active = (roles.data?.items ?? []).filter((r) => r.state !== 'trashed')
  const usedBy = (pick: (r: ListItem) => string[]) => (key: string) => {
    const titles = active.filter((r) => pick(r).includes(key)).map((r) => r.title)
    return titles.length ? `Masih dipakai lowongan: ${titles.join(', ')}` : null
  }
  const deptUse = usedBy((r) => (r.department ? [r.department] : []))
  const compUse = usedBy((r) => JSON.parse(r.competencies ?? '[]') as string[])

  const channels = d.apply.channels
  const rows = [...channels, ...APPLY_CHANNELS.filter((c) => !channels.includes(c))]
  const moveChannel = (i: number, by: number) => {
    const next = [...channels]
    const [x] = next.splice(i, 1)
    next.splice(i + by, 0, x)
    apply({ channels: next })
  }
  const site = `${PUBLIC_SITE}/id/careers`

  return (
    <EditLangProvider value={{ lang, setLang }}>
      <SuggestContext.Provider value={{ owner: 'Halaman Careers', group: 'Careers' }}>
        <Page
          wide
          responsiveAside
          sticky
          title="Halaman Careers"
          description="Teks, foto, nilai IDEAS, departemen, dan cara melamar di halaman Careers."
          back={{ label: 'Careers', href: '/careers' }}
          tabs={<LangTabs lang={lang} setLang={setLang} />}
          aside={
            <PagePublishPanel
              pageKey="careers"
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
            <Section n={1} id="seo" title="SEO" description="Judul tab browser dan teks di hasil pencarian Google." where="Tab browser dan Google">
              <TxField field="meta.title" label="Judul halaman" required max={120} value={d.meta.title} onChange={(title) => meta({ title })} />
              <TxField field="meta.description" label="Deskripsi" required multiline max={300} value={d.meta.description} onChange={(description) => meta({ description })} />
            </Section>

            <Section n={2} id="hero" title="Hero" description="Bagian paling atas halaman. Tulis *kata* untuk huruf miring." where="Atas halaman Careers" href={site}>
              <TxField field="hero.kicker" label="Label kecil" required max={80} value={d.hero.kicker} onChange={(kicker) => hero({ kicker })} />
              <TxField field="hero.title" label="Judul" required max={160} value={d.hero.title} onChange={(title) => hero({ title })} />
              <TxField field="hero.description" label="Deskripsi" required multiline max={400} value={d.hero.description} onChange={(description) => hero({ description })} />
              <TxField field="hero.cta" label="Teks tombol" required max={60} value={d.hero.cta} onChange={(cta) => hero({ cta })} />
              <FramedPhotoField field="hero.photo" label="Foto hero" slot="aspect-[16/9]" crop="16 / 9" value={d.hero.photo} onChange={(photo) => hero({ photo })} />
            </Section>

            <Section n={3} id="visi-misi" title="Visi & Misi" where="Bagian Visi & Misi" href={site}>
              <TxField field="intro.kicker" label="Label kecil" required max={80} value={d.intro.kicker} onChange={(kicker) => intro({ kicker })} />
              <TxField field="intro.title" label="Judul" required max={200} value={d.intro.title} onChange={(title) => intro({ title })} />
              <TxField field="intro.lead" label="Visi" required multiline max={600} value={d.intro.lead} onChange={(lead) => intro({ lead })} />
              <TxField field="intro.text" label="Makna nama SAJIWA" required multiline max={1200} value={d.intro.text} onChange={(text) => intro({ text })} />
              <TxField field="intro.missionLabel" label="Label daftar misi" required max={80} value={d.intro.missionLabel} onChange={(missionLabel) => intro({ missionLabel })} />
              <FieldShell label="Misi" hint="Misi terakhir adalah misi tentang tim; di website diberi label dan catatan di bawah ini.">
                <Repeater
                  field="intro.missions"
                  items={d.intro.missions}
                  onChange={(missions) => intro({ missions })}
                  blank={titledBlank}
                  add="Tambah misi"
                  title={(m, i) => m.title[lang] || `Misi ${i + 1}`}
                  render={(m, put, i) => <TitledFields field={`intro.missions.${i}`} value={m} onChange={put} />}
                />
              </FieldShell>
              <TxField field="intro.teamLabel" label="Label misi tim" required max={120} value={d.intro.teamLabel} onChange={(teamLabel) => intro({ teamLabel })} />
              <TxField field="intro.teamNote" label="Catatan misi tim" required max={200} value={d.intro.teamNote} onChange={(teamNote) => intro({ teamNote })} />
            </Section>

            <Section n={4} id="ideas" title="Nilai IDEAS" description="Huruf, nama nilai, perilaku, dan kompetensi dengan definisinya. Nama nilai di bahasa lain tampil kecil di bawahnya." where="Bagian nilai inti" href={site}>
              <TxField field="values.kicker" label="Label kecil" required max={80} value={d.values.kicker} onChange={(kicker) => values({ kicker })} />
              <TxField field="values.title" label="Judul" required max={200} value={d.values.title} onChange={(title) => values({ title })} />
              <TxField field="values.lead" label="Paragraf pembuka" required multiline max={600} value={d.values.lead} onChange={(lead) => values({ lead })} />
              <Repeater
                field="values.items"
                items={d.values.items}
                onChange={(items) => values({ items })}
                blank={() => ({ letter: '', title: tx(), behaviours: tx(), competencies: [] })}
                add="Tambah nilai"
                title={(v, i) => `${v.letter || '?'} · ${v.title[lang] || `Nilai ${i + 1}`}`}
                locked={(v) => v.competencies.map((c) => (c.key ? compUse(c.key) : null)).find(Boolean) ?? null}
                render={(v, put, i) => (
                  <>
                    <div className="grid gap-5 sm:grid-cols-[96px_minmax(0,1fr)]">
                      <TextField field={`values.items.${i}.letter`} label="Huruf" value={v.letter} onChange={(letter) => put({ ...v, letter: letter.toUpperCase().slice(0, 3) })} />
                      <TxField field={`values.items.${i}.title`} label="Nama nilai" max={160} value={v.title} onChange={(title) => put({ ...v, title })} />
                    </div>
                    <TxField field={`values.items.${i}.behaviours`} label="Perilaku" multiline hint="Satu perilaku per baris." value={v.behaviours} onChange={(behaviours) => put({ ...v, behaviours })} />
                    <FieldShell label="Kompetensi">
                      <Repeater
                        field={`values.items.${i}.competencies`}
                        items={v.competencies}
                        onChange={(competencies) => put({ ...v, competencies })}
                        blank={() => ({ key: '', name: '', text: tx() })}
                        add="Tambah kompetensi"
                        max={6}
                        title={(c, j) => c.name || `Kompetensi ${j + 1}`}
                        locked={(c) => (c.key ? compUse(c.key) : null)}
                        render={(c, putC, j) => (
                          <>
                            <TextField label="Nama" hint="Tetap dalam bahasa Inggris di kedua bahasa, seperti di dokumen nilai inti." value={c.name} onChange={(name) => putC({ ...c, name })} />
                            <TxField field={`values.items.${i}.competencies.${j}.text`} label="Definisi" multiline max={400} value={c.text} onChange={(text) => putC({ ...c, text })} />
                          </>
                        )}
                      />
                    </FieldShell>
                  </>
                )}
              />
            </Section>

            <Section n={5} id="benefit" title="Benefit" where="Bagian benefit" href={site}>
              <TxField field="benefits.kicker" label="Label kecil" required max={80} value={d.benefits.kicker} onChange={(kicker) => benefits({ kicker })} />
              <TxField field="benefits.title" label="Judul" required max={200} value={d.benefits.title} onChange={(title) => benefits({ title })} />
              <TxField field="benefits.lead" label="Paragraf pembuka" required multiline max={600} value={d.benefits.lead} onChange={(lead) => benefits({ lead })} />
              <FramedPhotoField field="benefits.photo" label="Foto benefit" crop="4 / 3" value={d.benefits.photo} onChange={(photo) => benefits({ photo })} />
              <FieldShell label="Poin benefit">
                <Repeater
                  field="benefits.items"
                  items={d.benefits.items}
                  onChange={(items) => benefits({ items })}
                  blank={titledBlank}
                  add="Tambah benefit"
                  title={(b, i) => b.title[lang] || `Benefit ${i + 1}`}
                  render={(b, put, i) => <TitledFields field={`benefits.items.${i}`} value={b} onChange={put} />}
                />
              </FieldShell>
              <Switch label="Daftar benefit ini masih contoh" checked={d.benefits.example} onCheckedChange={(example) => benefits({ example })} />
              {d.benefits.example && <TxField field="benefits.note" label="Catatan di bawah daftar" required max={300} value={d.benefits.note} onChange={(note) => benefits({ note })} />}
            </Section>

            <Section n={6} id="proses" title="Proses rekrutmen" where="Bagian proses rekrutmen" href={site}>
              <TxField field="process.kicker" label="Label kecil" required max={80} value={d.process.kicker} onChange={(kicker) => process({ kicker })} />
              <TxField field="process.title" label="Judul" required max={200} value={d.process.title} onChange={(title) => process({ title })} />
              <TxField field="process.lead" label="Paragraf pembuka" required multiline max={600} value={d.process.lead} onChange={(lead) => process({ lead })} />
              <FieldShell label="Langkah">
                <Repeater
                  field="process.steps"
                  items={d.process.steps}
                  onChange={(steps) => process({ steps })}
                  blank={titledBlank}
                  add="Tambah langkah"
                  title={(s, i) => s.title[lang] || `Langkah ${i + 1}`}
                  render={(s, put, i) => <TitledFields field={`process.steps.${i}`} value={s} onChange={put} />}
                />
              </FieldShell>
            </Section>

            <Section n={7} id="lowongan" title="Daftar lowongan" description="Teks di atas daftar lowongan, dan yang tampil saat tidak ada lowongan." where="Bagian lowongan" href={`${site}#lowongan`}>
              <TxField field="openings.kicker" label="Label kecil" required max={80} value={d.openings.kicker} onChange={(kicker) => openings({ kicker })} />
              <TxField field="openings.title" label="Judul" required max={200} value={d.openings.title} onChange={(title) => openings({ title })} />
              <TxField field="openings.lead" label="Paragraf pembuka" required multiline max={600} value={d.openings.lead} onChange={(lead) => openings({ lead })} />
              <TxField field="openings.empty.title" label="Saat tidak ada lowongan: judul" required max={200} value={d.openings.empty.title} onChange={(title) => openings({ empty: { ...d.openings.empty, title } })} />
              <TxField field="openings.empty.text" label="Saat tidak ada lowongan: teks" required multiline max={1200} value={d.openings.empty.text} onChange={(text) => openings({ empty: { ...d.openings.empty, text } })} />
            </Section>

            <Section n={8} id="lamaran-terbuka" title="Lamaran terbuka" description="Untuk pelamar yang belum menemukan posisi yang cocok." where="Di bawah daftar lowongan">
              <TxField field="open.title" label="Judul" required max={160} value={d.open.title} onChange={(title) => open({ title })} />
              <TxField field="open.text" label="Teks" required multiline max={600} value={d.open.text} onChange={(text) => open({ text })} />
              <TxField field="open.message" label="Pesan WhatsApp/email yang sudah terisi" required multiline max={400} value={d.open.message} onChange={(message) => open({ message })} />
              <TxField field="open.subject" label="Subjek email" required max={160} value={d.open.subject} onChange={(subject) => open({ subject })} />
            </Section>

            <Section n={9} id="departemen" title="Departemen" description="Pilihan departemen di editor lowongan. Departemen yang masih dipakai lowongan tidak bisa dihapus.">
              <Repeater
                field="departments"
                items={d.departments}
                onChange={(departments) => p.update((x) => ({ ...x, departments }))}
                blank={() => ({ key: '', label: tx() })}
                add="Tambah departemen"
                title={(x, i) => x.label[lang] || `Departemen ${i + 1}`}
                locked={(x) => (x.key ? deptUse(x.key) : null)}
                render={(x, put, i) => <TxField field={`departments.${i}.label`} label="Nama departemen" max={80} value={x.label} onChange={(label) => put({ ...x, label })} />}
              />
            </Section>

            <Section n={10} id="melamar" title="Cara melamar" description="Tombol lamaran di setiap lowongan dan di lamaran terbuka. Yang paling atas jadi tombol utama.">
              <FieldShell field="apply.channels" label="Saluran lamaran">
                <div className="grid gap-2">
                  {rows.map((c) => {
                    const i = channels.indexOf(c)
                    return (
                      <div key={c} className="flex items-center gap-2 rounded-lg px-3 py-2 ring-1 ring-kumo-line">
                        <Switch label={CHANNEL_LABEL[c]} checked={i >= 0} onCheckedChange={(on) => apply({ channels: on ? [...channels, c] : channels.filter((x) => x !== c) })} />
                        <span className="flex-1" />
                        {i === 0 && <span className="text-xs text-kumo-subtle">Tombol utama</span>}
                        {i >= 0 && (
                          <>
                            <Button variant="ghost" size="sm" shape="square" aria-label={`Naikkan ${CHANNEL_LABEL[c]}`} icon={<ArrowUp size={15} />} disabled={i === 0} onClick={() => moveChannel(i, -1)} />
                            <Button variant="ghost" size="sm" shape="square" aria-label={`Turunkan ${CHANNEL_LABEL[c]}`} icon={<ArrowDown size={15} />} disabled={i === channels.length - 1} onClick={() => moveChannel(i, 1)} />
                          </>
                        )}
                      </div>
                    )
                  })}
                </div>
              </FieldShell>
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  field="apply.whatsapp"
                  label="Nomor WhatsApp Careers"
                  prefix="+"
                  placeholder="62811…"
                  hint="Angka saja, diawali 62. Kosong = nomor WhatsApp utama website."
                  value={d.apply.whatsapp}
                  onChange={(v) => apply({ whatsapp: v.replace(/\D/g, '') })}
                />
                <TextField field="apply.email" label="Email lamaran" type="email" placeholder="careers@sajiwa.co.id" value={d.apply.email} onChange={(email) => apply({ email: email.trim() })} />
                <div className="sm:col-span-2">
                  <TextField field="apply.formUrl" label="Link Google Form" type="url" placeholder="https://forms.gle/…" hint="Kosong = tombol Google Form tampil “belum tersedia”." value={d.apply.formUrl} onChange={(formUrl) => apply({ formUrl: formUrl.trim() })} />
                </div>
              </div>
              <TxField field="apply.message" label="Pesan lamaran (WhatsApp dan email)" required multiline max={400} hint="Tulis {role} di tempat nama posisi." value={d.apply.message} onChange={(message) => apply({ message })} />
              <TxField field="apply.subject" label="Subjek email lamaran" required max={160} hint="Tulis {role} di tempat nama posisi." value={d.apply.subject} onChange={(subject) => apply({ subject })} />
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
