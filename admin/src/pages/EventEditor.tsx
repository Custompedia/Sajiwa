import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Button, Empty, LinkButton, Loader, Select, Switch } from '@cloudflare/kumo'
import { ArrowLeft } from '@phosphor-icons/react'
import {
  blankEvent,
  blankSession,
  EVENT_FORMATS,
  EVENT_TYPES,
  REGISTRATIONS,
  SAJIWA_HOST,
  SAJIWA_VENUE,
  slugify,
  tx,
  wibDate,
  wibIso,
  wibTime,
  type EventContent,
  type EventSession,
  type Lang,
  type Tx,
} from '../../../shared/content'
import { eventIssues } from '../../../shared/checklist'
import { DateTimeField, EditLangProvider, FieldShell, LangTabs, NamesField, Section, SlugField, TextField, TxField } from '../components/Fields'
import { FramedPhotoField } from '../components/FocusField'
import { LeaveDialog } from '../components/LeaveDialog'
import { SuggestContext } from '../components/MediaPicker'
import { PhotoList } from '../components/PhotoList'
import { PublishPanel } from '../components/PublishPanel'
import { Repeater } from '../components/Repeater'
import { StateBadge } from '../components/StateBadge'
import { Page } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { EVENT_FORMAT_LABEL, EVENT_TYPE_LABEL, options, REGISTRATION_LABEL } from '../lib/labels'
import { mutate } from '../lib/useFetch'
import { useRecordEditor } from '../lib/useRecordEditor'

/* One event, in the order of its page on the website. /events/new opens a blank one. Keyed by id: a fresh editor per record. */
export default function EventEditorPage() {
  const { id } = useParams()
  return <EventEditor key={id} id={id} />
}

function EventEditor({ id }: { id: string | undefined }) {
  const navigate = useNavigate()
  const e = useRecordEditor<EventContent>('event', id, blankEvent, eventIssues)
  const [lang, setLang] = useState<Lang>('id')
  const [slugTouched, setSlugTouched] = useState(!e.isNew)
  const d = e.draft
  const trashed = e.meta?.state === 'trashed'

  if (e.error)
    return (
      <Page title="Acara" aside={false}>
        <Empty title="Acara tidak bisa dibuka" description={e.error.message} contents={<LinkButton href="/events" icon={ArrowLeft}>Kembali ke daftar</LinkButton>} />
      </Page>
    )
  if (!d)
    return (
      <div className="grid place-items-center py-32">
        <Loader size="lg" />
      </div>
    )

  const set = <K extends keyof EventContent>(k: K, v: EventContent[K]) => e.update((x) => ({ ...x, [k]: v }))
  const locked = !!e.meta?.published
  const name = d.title.id || d.title.en
  // the address follows the title until it is set by hand, and never once published
  const setTitle = (t: Tx) => e.update((x) => ({ ...x, title: t, ...(slugTouched || locked ? {} : { slug: slugify(t.id || t.en) }) }))
  const setDateOnly = (on: boolean) =>
    e.update((x) => ({
      ...x,
      dateOnly: on,
      startsAt: wibIso(wibDate(x.startsAt), on ? '00:00' : '19:00'),
      endsAt: x.endsAt ? wibIso(wibDate(x.endsAt), on ? '23:59' : wibTime(x.endsAt)) : '',
    }))
  const page = `${PUBLIC_SITE}/id/events`

  return (
    <EditLangProvider value={{ lang, setLang }}>
      <SuggestContext.Provider value={{ owner: name, group: 'Events' }}>
        <Page
          wide
          responsiveAside
          sticky
          title={name || 'Acara baru'}
          pill={e.meta && <StateBadge state={e.meta.state} dirty={!!e.meta.dirty || e.unsaved} />}
          back={{ label: 'Events', href: '/events' }}
          tabs={<LangTabs lang={lang} setLang={setLang} />}
          aside={
            <PublishPanel
              kind="event"
              id={e.meta?.id ?? null}
              title={name || 'Tanpa judul'}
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
              onStateChange={(s, at) => (e.setState(s, at ? { published_at: at, dirty: 0, published: d } : {}), mutate('/events'))}
              onRemoved={() => navigate('/events')}
            />
          }
        >
          {trashed && (
            <p className="rounded-lg bg-kumo-recessed px-4 py-3 text-sm text-kumo-default ring-1 ring-kumo-line">Ada di Trash. Pulihkan untuk mengedit.</p>
          )}
          <div className={`grid gap-6 ${trashed ? 'opacity-60' : ''}`} inert={trashed}>
            <Section n={1} title="Dasar" description="Judul, alamat halaman, dan jenis acara." where="Kartu acara dan halaman detail" href={page}>
              <TxField field="title" label="Judul" required max={160} value={d.title} onChange={setTitle} />
              <SlugField
                field="slug"
                label="Alamat halaman"
                prefix="/events/"
                value={d.slug}
                locked={locked}
                hint="Terisi otomatis dari judul. Setelah di-publish, alamat dikunci."
                onChange={(v) => (setSlugTouched(true), set('slug', v))}
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <FieldShell label="Jenis acara">
                  <Select aria-label="Jenis acara" className="w-full" value={d.type} onValueChange={(v) => set('type', String(v) as EventContent['type'])} items={options(EVENT_TYPES, EVENT_TYPE_LABEL)} />
                </FieldShell>
                <FieldShell label="Acara contoh" hint="Untuk presentasi: ditandai Contoh di website dan tidak masuk Google.">
                  <Switch label="Ini acara contoh" checked={d.example} onCheckedChange={(on) => set('example', on)} />
                </FieldShell>
              </div>
            </Section>

            <Section n={2} title="Waktu & tempat" description="Zona waktu selalu WIB (Asia/Jakarta)." where="Halaman detail, kartu acara, dan file kalender">
              <Switch label="Jam belum diumumkan (tampilkan tanggal saja)" checked={d.dateOnly} onCheckedChange={setDateOnly} />
              <div className="grid gap-5 sm:grid-cols-2">
                <DateTimeField field="startsAt" label="Mulai" required value={d.startsAt} dateOnly={d.dateOnly} onChange={(v) => v && set('startsAt', v)} />
                <DateTimeField
                  field="endsAt"
                  label="Selesai"
                  optional
                  value={d.endsAt}
                  dateOnly={d.dateOnly}
                  defaultTime={d.dateOnly ? '23:59' : wibTime(d.startsAt)}
                  hint="Opsional. Untuk pameran beberapa hari, isi tanggal terakhirnya."
                  onChange={(v) => set('endsAt', v)}
                />
              </div>
              <div data-field="venue" className="grid gap-5 sm:grid-cols-2">
                <TextField label="Nama tempat" value={d.venue.name} onChange={(v) => set('venue', { ...d.venue, name: v })} />
                <TextField label="Kota" value={d.venue.city} onChange={(v) => set('venue', { ...d.venue, city: v })} />
                <div className="sm:col-span-2">
                  <TextField label="Alamat" value={d.venue.address} onChange={(v) => set('venue', { ...d.venue, address: v })} />
                </div>
                <div className="sm:col-span-2">
                  <TextField label="Link Google Maps" type="url" placeholder="https://www.google.com/maps/…" value={d.venue.mapsUrl} onChange={(v) => set('venue', { ...d.venue, mapsUrl: v.trim() })} />
                </div>
              </div>
              <Button variant="secondary" className="justify-self-start" onClick={() => set('venue', { ...SAJIWA_VENUE })}>
                Pakai tempat SAJIWA
              </Button>
            </Section>

            <Section n={3} title="Teks acara" description="Isi dalam Bahasa Indonesia dan English (tab di atas)." where="Halaman detail acara" href={page}>
              <TxField field="summary" label="Ringkasan" required multiline max={400} hint="Satu atau dua kalimat: kartu acara, pratinjau saat link dibagikan, dan hasil pencarian." value={d.summary} onChange={(v) => set('summary', v)} />
              <TxField field="about" label="Tentang acara" required multiline max={8000} hint="Pisahkan paragraf dengan satu baris kosong. Tulis *kata* untuk huruf miring." value={d.about} onChange={(v) => set('about', v)} />
              <FieldShell label="Bagian tambahan" hint="Misalnya “Yang akan didapat” atau “Info praktis”: paragraf, daftar, atau keduanya.">
                <Repeater
                  field="sections"
                  items={d.sections}
                  onChange={(v) => set('sections', v)}
                  blank={() => ({ title: tx(), text: tx(), list: tx() })}
                  add="Tambah bagian"
                  title={(s, i) => s.title[lang] || `Bagian ${i + 1}`}
                  render={(s, put, i) => (
                    <>
                      <TxField field={`sections.${i}.title`} label="Judul bagian" max={160} value={s.title} onChange={(v) => put({ ...s, title: v })} />
                      <TxField field={`sections.${i}.text`} label="Paragraf" multiline hint="Pisahkan paragraf dengan satu baris kosong." value={s.text} onChange={(v) => put({ ...s, text: v })} />
                      <TxField label="Daftar" multiline hint="Satu poin per baris." value={s.list} onChange={(v) => put({ ...s, list: v })} />
                    </>
                  )}
                />
              </FieldShell>
            </Section>

            <Section n={4} title="Poster" description="Rasio 4:5 (ukuran feed Instagram). Warna utamanya mewarnai halaman acara." where="Kartu acara dan halaman detail">
              <FramedPhotoField field="poster" label="Poster" hint="4:5" slot="aspect-[4/5]" crop="4 / 5" value={d.poster} onChange={(v) => set('poster', v)} />
            </Section>

            <Section n={5} title="Dokumentasi" description="Foto setelah acara selesai, dengan teks alternatif per foto." where="Halaman detail dan bagian Dokumentasi di halaman Events">
              <PhotoList field="gallery" value={d.gallery} onChange={(v) => set('gallery', v)} />
            </Section>

            <Section n={6} title="Sesi & pembicara" description="Bagi acara per sesi, atau isi daftar pembicara saja kalau tidak ada sesi." where="Halaman detail acara">
              <Repeater
                field="sessions"
                items={d.sessions}
                onChange={(v) => set('sessions', v)}
                blank={() => blankSession(wibDate(d.startsAt))}
                add="Tambah sesi"
                title={(s, i) => s.name || `Sesi ${i + 1}`}
                render={(s, put) => (
                  <>
                    <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_220px]">
                      <TextField label="Nama sesi" placeholder="Talkshow" value={s.name} onChange={(v) => put({ ...s, name: v })} />
                      <FieldShell label="Format">
                        <Select aria-label="Format sesi" className="w-full" value={s.format} onValueChange={(v) => put({ ...s, format: String(v) as EventSession['format'] })} items={options(EVENT_FORMATS, EVENT_FORMAT_LABEL)} />
                      </FieldShell>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <DateTimeField label="Mulai sesi" value={s.startsAt} onChange={(v) => v && put({ ...s, startsAt: v })} />
                      <DateTimeField label="Selesai sesi" value={s.endsAt} onChange={(v) => v && put({ ...s, endsAt: v })} />
                    </div>
                    <NamesField label="Pembicara" placeholder="Satu nama per baris" value={s.speakers} onChange={(v) => put({ ...s, speakers: v })} />
                  </>
                )}
              />
              {d.sessions.length === 0 && (
                <NamesField field="speakers" label="Pembicara atau pemandu" hint="Untuk acara tanpa sesi. Satu nama per baris." value={d.speakers} onChange={(v) => set('speakers', v)} />
              )}
            </Section>

            <Section n={7} title="Penyelenggara" description="Nama, Instagram, dan website setiap penyelenggara." where="Halaman detail acara">
              <Repeater
                field="hosts"
                items={d.hosts}
                onChange={(v) => set('hosts', v)}
                blank={() => ({ name: '', instagram: '', url: '' })}
                add="Tambah penyelenggara"
                title={(h, i) => h.name || `Penyelenggara ${i + 1}`}
                render={(h, put) => (
                  <div className="grid gap-5 sm:grid-cols-3">
                    <TextField label="Nama" value={h.name} onChange={(v) => put({ ...h, name: v })} />
                    <TextField label="Instagram" type="url" placeholder="https://www.instagram.com/…" value={h.instagram} onChange={(v) => put({ ...h, instagram: v.trim() })} />
                    <TextField label="Website" type="url" placeholder="https://…" value={h.url} onChange={(v) => put({ ...h, url: v.trim() })} />
                  </div>
                )}
              />
              {!d.hosts.some((h) => h.name === SAJIWA_HOST.name) && (
                <Button variant="secondary" className="justify-self-start" onClick={() => set('hosts', [...d.hosts, { ...SAJIWA_HOST }])}>
                  Tambah SAJIWA
                </Button>
              )}
            </Section>

            <Section n={8} title="Pendaftaran" description="Acara yang sudah lewat otomatis tampil selesai di website." where="Tombol daftar di halaman detail">
              <FieldShell label="Status pendaftaran">
                <Select aria-label="Status pendaftaran" className="w-full sm:w-72" value={d.registration} onValueChange={(v) => set('registration', String(v) as EventContent['registration'])} items={options(REGISTRATIONS, REGISTRATION_LABEL)} />
              </FieldShell>
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="Link Luma" type="url" placeholder="https://lu.ma/…" value={d.lumaUrl} onChange={(v) => set('lumaUrl', v.trim())} />
                <TextField label="Link pendaftaran lain" type="url" placeholder="https://…" value={d.registrationUrl} onChange={(v) => set('registrationUrl', v.trim())} />
              </div>
              <p className="text-xs text-kumo-subtle">Tanpa link, pendaftaran yang dibuka diarahkan ke WhatsApp SAJIWA.</p>
            </Section>
          </div>
          <LeaveDialog editor={e} />
        </Page>
      </SuggestContext.Provider>
    </EditLangProvider>
  )
}
