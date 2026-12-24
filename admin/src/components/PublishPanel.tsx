import { Banner, Button } from '@cloudflare/kumo'
import { ArrowCounterClockwise, ArrowSquareOut, CaretRight, CheckCircle, Circle, CircleNotch, Eye, EyeSlash, RocketLaunch, Trash, WarningCircle } from '@phosphor-icons/react'
import type { RecordState } from '../../../shared/content'
import { issueText, type Issue } from '../../../shared/checklist'
import { ASIDE_CLOSE_MS, AsideSection, useAside } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { useContentActions } from '../lib/actions'
import { ago, dateTime } from '../lib/format'
import { KINDS } from '../lib/labels'
import { reveal } from '../lib/reveal'
import type { Kind, PageKey, PageRecord } from '../lib/types'
import { useState } from 'react'
import { useConfirm } from './Confirm'
import { useFieldLang } from './Fields'
import { StateBadge } from './StateBadge'
import { useToasts } from './Toaster'

/*
 * The editor's right-hand panel: where the item stands, Simpan draft / Publish / Preview, and what is still missing
 * (live, from shared/checklist.ts like the Worker's own check): each row goes to its empty field. Publish with
 * something missing opens a short popup instead, and "Tunjukkan" goes to the first one. PublishPanel is for an event,
 * a role or a project; PagePublishPanel for a page's settings (only Simpan draft and Publish).
 */

/** Go to the field of an issue, switching the language tab when the other language is the empty one. */
function useGoTo() {
  const [lang, setLang] = useFieldLang()
  const toasts = useToasts()
  const { closeAside } = useAside()
  return (issue: Issue) => {
    // below the desktop breakpoint this panel is a dialog: close it first so the page behind it is what scrolls
    const to = reveal(issue, lang, setLang, closeAside() ? ASIDE_CLOSE_MS : undefined)
    if (to)
      toasts.add({
        title: `Beralih ke ${to === 'en' ? 'English' : 'Bahasa Indonesia'}`,
        description: `Isian ${lang === 'en' ? 'English' : 'Bahasa Indonesia'} tetap ada; bagian ini yang masih kosong.`,
      })
  }
}

/** Publish pressed with something missing: the list in a popup, "Tunjukkan" goes to the first one. */
function useMissing() {
  const { confirm, dialog } = useConfirm()
  const goTo = useGoTo()
  const ask = async (issues: Issue[]) => {
    const go = await confirm({
      title: 'Belum bisa di-publish',
      body: (
        <span className="grid gap-1">
          <span>Masih ada yang perlu diisi:</span>
          {issues.slice(0, 8).map((i) => (
            <span key={`${i.field}|${i.label}`} className="text-kumo-default">
              • {issueText(i)}
            </span>
          ))}
          {issues.length > 8 && <span>dan {issues.length - 8} lainnya</span>}
        </span>
      ),
      action: 'Tunjukkan',
    })
    if (go) goTo(issues[0])
  }
  return { ask, dialog }
}

/** What still stops Publish, one row each; a row goes to its field. */
export function Checklist({ issues }: { issues: Issue[] }) {
  const goTo = useGoTo()
  if (!issues.length)
    return (
      <p className="flex items-center gap-1.5 text-sm text-kumo-default">
        <CheckCircle size={15} weight="fill" className="text-kumo-success" /> Siap di-publish, semua isian lengkap
      </p>
    )
  return (
    <>
      <p className="text-sm font-medium text-kumo-strong">{issues.length} hal lagi sebelum bisa di-publish</p>
      <ul className="-mx-2 mt-2 grid">
        {issues.map((i) => (
          <li key={`${i.field}|${i.label}`}>
            <button type="button" onClick={() => goTo(i)} className="group flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm text-kumo-default transition hover:bg-kumo-tint">
              <Circle size={14} className="shrink-0 text-kumo-subtle" />
              <span className="min-w-0 flex-1">{issueText(i)}</span>
              <CaretRight size={13} className="shrink-0 text-kumo-subtle opacity-0 transition group-hover:opacity-100" />
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

/** "Menyimpan…", "Belum tersimpan", "Ada perubahan yang belum disimpan" or "Tersimpan 5 mnt lalu". */
function SaveStatus({ saving, saveError, empty, unsaved, savedAt }: { saving: boolean; saveError: string | null; empty?: string; unsaved: boolean; savedAt: string | null }) {
  return (
    <p className="mb-4 flex items-center gap-1.5 text-sm text-kumo-subtle" aria-live="polite">
      {saving ? (
        <>
          <CircleNotch size={15} className="animate-spin" /> Menyimpan…
        </>
      ) : saveError ? (
        <>
          <WarningCircle size={15} className="text-kumo-danger" /> <span className="text-kumo-danger">Belum tersimpan</span>
        </>
      ) : empty ? (
        empty
      ) : unsaved ? (
        'Ada perubahan yang belum disimpan'
      ) : (
        <>
          <CheckCircle size={15} className="text-kumo-success" /> Tersimpan {ago(savedAt)}
        </>
      )}
    </p>
  )
}

/** "Tayang sejak" and the address on the website. */
function Facts({ live, publishedAt, path }: { live: boolean; publishedAt: string | null; path: string }) {
  return (
    <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
      <dt className="text-kumo-subtle">Tayang sejak</dt>
      <dd className="text-right">{live ? dateTime(publishedAt) : '-'}</dd>
      <dt className="text-kumo-subtle">Alamat</dt>
      <dd className="min-w-0 truncate text-right">
        {live ? (
          <a href={`${PUBLIC_SITE}${path}`} target="_blank" rel="noreferrer" className="inline-flex max-w-full items-center gap-1 text-kumo-link hover:underline">
            <span className="truncate">{path}</span> <ArrowSquareOut size={12} className="shrink-0" />
          </a>
        ) : (
          <span className="text-kumo-subtle">{path}</span>
        )}
      </dd>
    </dl>
  )
}

export function PublishPanel({
  kind,
  id,
  title,
  slug,
  state,
  dirty,
  isNew,
  unsaved,
  saving,
  savedAt,
  saveError,
  issues,
  publishedAt,
  onSave,
  onStateChange,
  onRemoved,
}: {
  kind: Kind
  id: number | null
  title: string
  slug: string
  state: RecordState
  dirty: boolean
  isNew: boolean
  unsaved: boolean
  saving: boolean
  savedAt: string | null
  saveError: string | null
  issues: Issue[]
  publishedAt: string | null
  onSave: () => Promise<boolean>
  onStateChange: (s: RecordState, publishedAt?: string) => void
  /** after Hapus permanen: back to the list */
  onRemoved: () => void
}) {
  const missing = useMissing()
  const actions = useContentActions(kind, missing.ask)
  const [lang] = useFieldLang()
  const live = state === 'published'
  // one action at a time: a second click while one is in flight does nothing
  const [busy, setBusy] = useState(false)
  async function once<T>(fn: () => Promise<T>): Promise<T | undefined> {
    if (busy) return
    setBusy(true)
    try {
      return await fn()
    } finally {
      setBusy(false)
    }
  }

  const publish = () =>
    once(async () => {
      if (!id) return
      if (issues.length) return void (await missing.ask(issues))
      if (unsaved && !(await onSave())) return
      const r = await actions.publish(id, title)
      if (r) onStateChange('published', String(r.published_at ?? new Date().toISOString()))
    })
  async function preview() {
    if (!id) return
    if (unsaved && !(await onSave())) return
    await actions.preview(id, lang)
  }

  return (
    <>
      {missing.dialog}
      <AsideSection title="Publikasi" extra={!isNew && <StateBadge state={state} dirty={dirty || unsaved} />}>
        <SaveStatus saving={saving} saveError={saveError} empty={isNew ? 'Belum disimpan. Simpan draft untuk mulai.' : undefined} unsaved={unsaved} savedAt={savedAt} />
        <div className="grid gap-2">
          {state === 'trashed' ? (
            <>
              <p className="text-sm text-kumo-subtle">Ada di Trash. Pulihkan dulu untuk mengubah atau mem-publish.</p>
              <Button
                className="w-full justify-center"
                icon={ArrowCounterClockwise}
                loading={busy}
                disabled={busy}
                onClick={() =>
                  void once(async () => {
                    if (!id) return
                    const r = await actions.restore(id, title)
                    if (r) onStateChange(r.state as RecordState)
                  })
                }
              >
                Pulihkan dari Trash
              </Button>
              <Button className="w-full justify-center" variant="secondary-destructive" icon={Trash} disabled={busy} onClick={() => void once(async () => id && (await actions.remove(id, title)) && onRemoved())}>
                Hapus permanen
              </Button>
            </>
          ) : (
            <>
              {live && !dirty && !unsaved ? (
                <Button className="w-full justify-center" variant="secondary" icon={CheckCircle} disabled>
                  Tayang · tidak ada perubahan
                </Button>
              ) : (
                <Button className="w-full justify-center" variant="primary" icon={RocketLaunch} loading={busy} disabled={isNew || busy} onClick={() => void publish()}>
                  {live ? 'Publish perubahan' : 'Publish'}
                </Button>
              )}
              <div className="grid grid-cols-2 gap-2">
                <Button className="w-full justify-center whitespace-nowrap" loading={saving} disabled={!isNew && !unsaved} onClick={() => void onSave()}>
                  Simpan draft
                </Button>
                <Button className="w-full justify-center" icon={Eye} disabled={isNew} onClick={() => void preview()}>
                  Preview
                </Button>
              </div>
            </>
          )}
        </div>
        {saveError && <Banner variant="error" size="sm" className="mt-3" description={saveError} />}
        {!isNew && state !== 'trashed' && (
          <div className="mt-5 border-t border-kumo-hairline pt-4">
            <Checklist issues={issues} />
          </div>
        )}
        {!isNew && <Facts live={live} publishedAt={publishedAt} path={KINDS[kind].site(slug)} />}
      </AsideSection>

      {!isNew && id && state !== 'trashed' && (
        <AsideSection title="Lainnya">
          <div className="grid gap-2">
            {live && (
              <>
                <Button className="w-full justify-center" icon={EyeSlash} disabled={busy} onClick={() => void once(async () => (await actions.takedown(id, title)) && onStateChange('taken_down'))}>
                  Turunkan dari website
                </Button>
                {kind === 'role' && <p className="text-xs text-kumo-subtle">Lowongan sudah terisi? Turunkan saja, tidak perlu dihapus.</p>}
              </>
            )}
            <Button className="w-full justify-center" variant="secondary-destructive" icon={Trash} disabled={busy} onClick={() => void once(async () => (await actions.trash(id, title, live)) && onStateChange('trashed'))}>
              Pindahkan ke Trash
            </Button>
          </div>
        </AsideSection>
      )}
      {actions.dialog}
    </>
  )
}

/** The panel of a page's settings: Simpan draft, Publish, Preview, and the checklist. */
export function PagePublishPanel({
  pageKey,
  record,
  unsaved,
  saving,
  publishing,
  issues,
  onSave,
  onPublish,
  onPreview,
}: {
  pageKey: PageKey
  record: PageRecord<unknown>
  unsaved: boolean
  saving: boolean
  publishing: boolean
  issues: Issue[]
  onSave: () => Promise<boolean>
  onPublish: (onIncomplete?: (issues: Issue[]) => void) => Promise<boolean>
  onPreview: () => void
}) {
  const missing = useMissing()
  const live = !!record.published
  async function publish() {
    if (publishing) return
    if (issues.length) return void (await missing.ask(issues))
    await onPublish(missing.ask)
  }
  return (
    <>
      {missing.dialog}
      <AsideSection title="Publikasi" extra={<StateBadge state={live ? 'published' : 'draft'} dirty={record.dirty || unsaved} />}>
        <SaveStatus saving={saving} saveError={null} empty={!record.saved && !unsaved ? 'Belum pernah disimpan.' : undefined} unsaved={unsaved} savedAt={record.updated_at} />
        <div className="grid gap-2">
          {live && !record.dirty && !unsaved ? (
            <Button className="w-full justify-center" variant="secondary" icon={CheckCircle} disabled>
              Tayang · tidak ada perubahan
            </Button>
          ) : (
            <Button className="w-full justify-center" variant="primary" icon={RocketLaunch} loading={publishing} disabled={publishing || (!record.saved && !unsaved)} onClick={() => void publish()}>
              {live ? 'Publish perubahan' : 'Publish'}
            </Button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Button className="w-full justify-center whitespace-nowrap" loading={saving} disabled={!unsaved} onClick={() => void onSave()}>
              Simpan draft
            </Button>
            <Button className="w-full justify-center" icon={Eye} onClick={onPreview}>
              Preview
            </Button>
          </div>
        </div>
        <div className="mt-5 border-t border-kumo-hairline pt-4">
          <Checklist issues={issues} />
        </div>
        <Facts live={live} publishedAt={record.published_at} path={pageKey === 'home' || pageKey === 'site' ? '/id' : `/id/${pageKey}`} />
      </AsideSection>
    </>
  )
}
