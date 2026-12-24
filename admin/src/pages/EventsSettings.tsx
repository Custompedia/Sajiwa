import { useState } from 'react'
import { Empty, LinkButton, Loader } from '@cloudflare/kumo'
import { ArrowLeft } from '@phosphor-icons/react'
import type { EventsPage, Lang } from '../../../shared/content'
import { eventsPageIssues } from '../../../shared/checklist'
import { EditLangProvider, LangTabs, Section, TxField } from '../components/Fields'
import { FramedPhotoField } from '../components/FocusField'
import { LeaveDialog } from '../components/LeaveDialog'
import { SuggestContext } from '../components/MediaPicker'
import { PreviewDialog } from '../components/PreviewDialog'
import { PagePublishPanel } from '../components/PublishPanel'
import { SaveBar } from '../components/SaveBar'
import { Page } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { ago } from '../lib/format'
import { usePageEditor } from '../lib/usePageEditor'

/* Pengaturan Halaman Events: SEO, hero, the board, documentation, the follow call, and the events part of the home page. */
export default function EventsSettings() {
  const p = usePageEditor<EventsPage>('events', eventsPageIssues)
  const [lang, setLang] = useState<Lang>('id')

  if (p.error && !p.record)
    return (
      <Page title="Halaman Events" aside={false}>
        <Empty title="Pengaturan tidak bisa dibuka" description={p.error.message} contents={<LinkButton href="/events" icon={ArrowLeft}>Kembali ke Events</LinkButton>} />
      </Page>
    )
  const d = p.draft
  if (!d || !p.record)
    return (
      <div className="grid place-items-center py-32">
        <Loader size="lg" />
      </div>
    )

  const meta = (v: Partial<EventsPage['meta']>) => p.update((x) => ({ ...x, meta: { ...x.meta, ...v } }))
  const hero = (v: Partial<EventsPage['hero']>) => p.update((x) => ({ ...x, hero: { ...x.hero, ...v } }))
  const board = (v: Partial<EventsPage['board']>) => p.update((x) => ({ ...x, board: { ...x.board, ...v } }))
  const docs = (v: Partial<EventsPage['docs']>) => p.update((x) => ({ ...x, docs: { ...x.docs, ...v } }))
  const follow = (v: Partial<EventsPage['follow']>) => p.update((x) => ({ ...x, follow: { ...x.follow, ...v } }))
  const home = (v: Partial<EventsPage['home']>) => p.update((x) => ({ ...x, home: { ...x.home, ...v } }))
  const site = `${PUBLIC_SITE}/id/events`

  return (
    <EditLangProvider value={{ lang, setLang }}>
      <SuggestContext.Provider value={{ owner: 'Halaman Events', group: 'Events' }}>
        <Page
          wide
          responsiveAside
          sticky
          title="Halaman Events"
          description="Teks dan foto halaman Events & Activity, serta bagian acara di Beranda."
          back={{ label: 'Events', href: '/events' }}
          tabs={<LangTabs lang={lang} setLang={setLang} />}
          aside={
            <PagePublishPanel
              pageKey="events"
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

            <Section n={2} title="Hero" description="Bagian paling atas halaman. Tulis *kata* untuk huruf miring." where="Atas halaman Events" href={site}>
              <TxField field="hero.kicker" label="Label kecil" required max={80} value={d.hero.kicker} onChange={(kicker) => hero({ kicker })} />
              <TxField field="hero.title" label="Judul" required max={160} value={d.hero.title} onChange={(title) => hero({ title })} />
              <TxField field="hero.description" label="Deskripsi" required multiline max={400} value={d.hero.description} onChange={(description) => hero({ description })} />
              <FramedPhotoField field="hero.photo" label="Foto hero" slot="aspect-[16/9]" crop="16 / 9" value={d.hero.photo} onChange={(photo) => hero({ photo })} />
            </Section>

            <Section n={3} title="Papan acara" description="Judul daftar acara, dan teks saat belum ada acara mendatang." where="Daftar acara" href={site}>
              <TxField field="board.kicker" label="Label kecil" required max={80} value={d.board.kicker} onChange={(kicker) => board({ kicker })} />
              <TxField field="board.title" label="Judul" required max={160} value={d.board.title} onChange={(title) => board({ title })} />
              <TxField field="board.empty" label="Saat kosong: judul" required max={200} value={d.board.empty} onChange={(empty) => board({ empty })} />
              <TxField field="board.emptyNote" label="Saat kosong: catatan" required max={300} value={d.board.emptyNote} onChange={(emptyNote) => board({ emptyNote })} />
            </Section>

            <Section n={4} title="Dokumentasi" where="Bagian foto acara yang sudah lewat" href={site}>
              <TxField field="docs.kicker" label="Label kecil" required max={80} value={d.docs.kicker} onChange={(kicker) => docs({ kicker })} />
              <TxField field="docs.title" label="Judul" required max={160} value={d.docs.title} onChange={(title) => docs({ title })} />
            </Section>

            <Section n={5} title="Ajakan follow" description="Ajakan mengikuti Instagram dan pesan WhatsApp yang sudah terisi." where="Bawah halaman Events" href={site}>
              <TxField field="follow.kicker" label="Label kecil" required max={80} value={d.follow.kicker} onChange={(kicker) => follow({ kicker })} />
              <TxField field="follow.heading" label="Judul" required max={200} value={d.follow.heading} onChange={(heading) => follow({ heading })} />
              <TxField field="follow.message" label="Pesan WhatsApp" required multiline max={400} value={d.follow.message} onChange={(message) => follow({ message })} />
            </Section>

            <Section n={6} title="Bagian acara di Beranda" where="Beranda" href={`${PUBLIC_SITE}/id`}>
              <TxField field="home.title" label="Judul" required max={200} value={d.home.title} onChange={(title) => home({ title })} />
              <TxField field="home.description" label="Deskripsi" required multiline max={1200} value={d.home.description} onChange={(description) => home({ description })} />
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
