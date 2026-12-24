import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Empty, LinkButton, Loader, Select, Switch } from '@cloudflare/kumo'
import { ArrowLeft } from '@phosphor-icons/react'
import { ARRANGEMENTS, blankRole, competencyKeys, JOB_TYPES, slugify, type CareersPage, type Lang, type RoleContent, type Tx } from '../../../shared/content'
import { roleIssues } from '../../../shared/checklist'
import { EditLangProvider, FieldShell, LangTabs, Section, SlugField, TextField, TxField } from '../components/Fields'
import { LeaveDialog } from '../components/LeaveDialog'
import { PublishPanel } from '../components/PublishPanel'
import { StateBadge } from '../components/StateBadge'
import { Page } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { ARRANGEMENT_LABEL, JOB_TYPE_LABEL, options } from '../lib/labels'
import type { PageRecord } from '../lib/types'
import { mutate, useFetch } from '../lib/useFetch'
import { useRecordEditor } from '../lib/useRecordEditor'

/* One role. Departments and competencies come from the careers page settings; /careers/new opens a blank one. */
export default function RoleEditorPage() {
  const { id } = useParams()
  return <RoleEditor key={id} id={id} />
}

function RoleEditor({ id }: { id: string | undefined }) {
  const navigate = useNavigate()
  const careers = useFetch<PageRecord<CareersPage>>('/pages/careers')
  const live = careers.data?.published ?? null
  const loaded = !!careers.data
  // the Worker checks a role against the live careers page; until that has loaded there is nothing to say
  const check = useCallback((r: RoleContent) => (loaded ? roleIssues(r, live) : []), [loaded, live])
  const e = useRecordEditor<RoleContent>('role', id, blankRole, check)
  const [lang, setLang] = useState<Lang>('id')
  const [slugTouched, setSlugTouched] = useState(!e.isNew)
  const d = e.draft
  const trashed = e.meta?.state === 'trashed'

  if (e.error)
    return (
      <Page title="Lowongan" aside={false}>
        <Empty title="Lowongan tidak bisa dibuka" description={e.error.message} contents={<LinkButton href="/careers" icon={ArrowLeft}>Kembali ke daftar</LinkButton>} />
      </Page>
    )
  if (!d)
    return (
      <div className="grid place-items-center py-32">
        <Loader size="lg" />
      </div>
    )

  const set = <K extends keyof RoleContent>(k: K, v: RoleContent[K]) => e.update((x) => ({ ...x, [k]: v }))
  const locked = !!e.meta?.published
  const name = d.title.id || d.title.en
  const setTitle = (t: Tx) => e.update((x) => ({ ...x, title: t, ...(slugTouched || locked ? {} : { slug: slugify(t.en || t.id) }) }))

  const draftPage = careers.data?.draft
  const liveDepts = new Set(live?.departments.map((x) => x.key) ?? [])
  const liveComps = new Set(live ? competencyKeys(live) : [])
  const deptItems: Record<string, string> = {
    none: 'Pilih departemen',
    ...Object.fromEntries((draftPage?.departments ?? []).filter((x) => x.key).map((x) => [x.key, `${x.label.id || x.label.en}${liveDepts.has(x.key) ? '' : ' (belum di-publish)'}`])),
  }
  if (d.department && !deptItems[d.department]) deptItems[d.department] = `${d.department} (sudah tidak ada di Halaman Careers)`
  // a competency the role still carries but the page no longer has (a role restored from Trash): it must stay removable
  const knownComps = new Set((draftPage?.values.items ?? []).flatMap((v) => v.competencies.map((c) => c.key)))
  const orphanComps = !draftPage ? [] : d.competencies.filter((k) => !knownComps.has(k))
  const toggle = (key: string) => set('competencies', d.competencies.includes(key) ? d.competencies.filter((k) => k !== key) : [...d.competencies, key])

  return (
    <EditLangProvider value={{ lang, setLang }}>
      <Page
        wide
        responsiveAside
        sticky
        title={name || 'Lowongan baru'}
        pill={e.meta && <StateBadge state={e.meta.state} dirty={!!e.meta.dirty || e.unsaved} />}
        back={{ label: 'Careers', href: '/careers' }}
        tabs={<LangTabs lang={lang} setLang={setLang} />}
        aside={
          <PublishPanel
            kind="role"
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
            onStateChange={(s, at) => (e.setState(s, at ? { published_at: at, dirty: 0, published: d } : {}), mutate('/roles'))}
            onRemoved={() => navigate('/careers')}
          />
        }
      >
        {trashed && (
          <p className="rounded-lg bg-kumo-recessed px-4 py-3 text-sm text-kumo-default ring-1 ring-kumo-line">Ada di Trash. Pulihkan untuk mengedit.</p>
        )}
        <div className={`grid gap-6 ${trashed ? 'opacity-60' : ''}`} inert={trashed}>
          <Section n={1} title="Dasar" description="Nama posisi dan alamatnya di halaman Careers." where="Daftar lowongan di halaman Careers" href={`${PUBLIC_SITE}/id/careers`}>
            <TxField field="title" label="Nama posisi" required max={160} value={d.title} onChange={setTitle} />
            <SlugField
              field="slug"
              label="Alamat (anchor)"
              prefix="/careers#posisi-"
              value={d.slug}
              locked={locked}
              hint="Terisi otomatis dari nama posisi (English). Setelah di-publish, alamat dikunci."
              onChange={(v) => (setSlugTouched(true), set('slug', v))}
            />
            <FieldShell label="Lowongan contoh" hint="Untuk presentasi: ditandai Contoh di website.">
              <Switch label="Ini lowongan contoh" checked={d.example} onCheckedChange={(on) => set('example', on)} />
            </FieldShell>
          </Section>

          <Section n={2} title="Detail" description="Departemen, tipe kerja, pengaturan kerja, lokasi, dan tanggal posting.">
            <FieldShell
              field="department"
              label="Departemen"
              hint={
                <>
                  Daftarnya diatur di <Link to="/careers/settings" className="font-medium text-kumo-link hover:underline">Pengaturan Halaman Careers</Link>. Departemen baru perlu di-publish di sana dulu.
                </>
              }
            >
              <Select aria-label="Departemen" className="w-full sm:w-80" value={d.department || 'none'} onValueChange={(v) => set('department', String(v) === 'none' ? '' : String(v))} items={deptItems} />
            </FieldShell>
            <div className="grid gap-5 sm:grid-cols-3">
              <FieldShell label="Tipe kerja">
                <Select aria-label="Tipe kerja" className="w-full" value={d.type} onValueChange={(v) => set('type', String(v) as RoleContent['type'])} items={options(JOB_TYPES, JOB_TYPE_LABEL)} />
              </FieldShell>
              <FieldShell label="Pengaturan kerja">
                <Select aria-label="Pengaturan kerja" className="w-full" value={d.arrangement} onValueChange={(v) => set('arrangement', String(v) as RoleContent['arrangement'])} items={options(ARRANGEMENTS, ARRANGEMENT_LABEL)} />
              </FieldShell>
              <TextField field="location" label="Lokasi" value={d.location} onChange={(v) => set('location', v)} />
            </div>
            <TextField field="posted" label="Tanggal posting" type="date" hint="Lowongan terbaru tampil paling atas." value={d.posted} onChange={(v) => v && set('posted', v)} />
          </Section>

          <Section n={3} title="Kompetensi utama" description="Pilih kompetensi yang paling dibutuhkan, dari nilai IDEAS di Pengaturan Halaman Careers." where="Di bawah ringkasan lowongan">
            <div data-field="competencies" className="grid gap-4">
              {(draftPage?.values.items ?? []).map((v, vi) => (
                <fieldset key={vi} className="grid gap-2">
                  <legend className="mb-1 text-sm font-medium text-kumo-default">
                    {v.letter} · {v.title.id || v.title.en}
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {v.competencies
                      .filter((c) => c.key)
                      .map((c) => {
                        const on = d.competencies.includes(c.key)
                        return (
                          <button
                            key={c.key}
                            type="button"
                            aria-pressed={on}
                            onClick={() => toggle(c.key)}
                            className={`rounded-full px-3 py-1.5 text-sm ring-1 transition ${on ? 'bg-kumo-brand text-white ring-kumo-brand' : 'bg-kumo-base text-kumo-default ring-kumo-line hover:bg-kumo-tint'}`}
                          >
                            {c.name}
                            {!liveComps.has(c.key) && <span className="opacity-70"> (belum di-publish)</span>}
                          </button>
                        )
                      })}
                  </div>
                </fieldset>
              ))}
              {orphanComps.length > 0 && (
                <fieldset className="grid gap-2">
                  <legend className="mb-1 text-sm font-medium text-kumo-default">Tidak ada lagi di Halaman Careers</legend>
                  <div className="flex flex-wrap gap-2">
                    {orphanComps.map((k) => (
                      <button
                        key={k}
                        type="button"
                        aria-pressed
                        title="Klik untuk melepas kompetensi ini"
                        onClick={() => toggle(k)}
                        className="rounded-full bg-kumo-brand px-3 py-1.5 text-sm text-white ring-1 ring-kumo-brand transition hover:opacity-90"
                      >
                        {k}
                        <span className="opacity-70"> (sudah tidak ada di Halaman Careers)</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}
              {!draftPage?.values.items.length && (
                <p className="text-sm text-kumo-subtle">
                  Belum ada nilai IDEAS. Isi dulu di <Link to="/careers/settings" className="font-medium text-kumo-link hover:underline">Pengaturan Halaman Careers</Link>.
                </p>
              )}
            </div>
          </Section>

          <Section n={4} title="Teks lowongan" description="Isi dalam Bahasa Indonesia dan English (tab di atas)." where="Kartu lowongan di halaman Careers">
            <TxField field="summary" label="Ringkasan" required multiline max={600} value={d.summary} onChange={(v) => set('summary', v)} />
            <TxField field="duties" label="Tanggung jawab" required multiline hint="Satu tugas per baris." value={d.duties} onChange={(v) => set('duties', v)} />
            <TxField field="qualifications" label="Kualifikasi" required multiline hint="Satu syarat per baris." value={d.qualifications} onChange={(v) => set('qualifications', v)} />
          </Section>
        </div>
        <LeaveDialog editor={e} />
      </Page>
    </EditLangProvider>
  )
}
