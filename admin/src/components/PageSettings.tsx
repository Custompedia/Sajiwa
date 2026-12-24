import { useState, type ReactNode } from 'react'
import { Empty, LinkButton, Loader } from '@cloudflare/kumo'
import { ArrowLeft } from '@phosphor-icons/react'
import type { FramedPhoto, Lang, Photo, Tx } from '../../../shared/content'
import type { Issue } from '../../../shared/checklist'
import { Page } from '../layout/Page'
import { ago } from '../lib/format'
import type { PageKey } from '../lib/types'
import { usePageEditor } from '../lib/usePageEditor'
import { EditLangProvider, LangTabs, TextField, TxField } from './Fields'
import { FramedPhotoField } from './FocusField'
import { ImageSlot } from './ImageSlot'
import { LeaveDialog } from './LeaveDialog'
import { SuggestContext } from './MediaPicker'
import { PreviewDialog } from './PreviewDialog'
import { PagePublishPanel } from './PublishPanel'
import { SaveBar } from './SaveBar'

/*
 * The frame of a page's settings (Halaman Beranda, Halaman Tentang, Kontak & Footer): title, language tabs, Publikasi
 * panel, save bar and the guards around them. The fields inside are named by their path in the document
 * ("intro.title", "building.photos.2"), the same one the checklist uses.
 */

/** The paths in T that lead to a V. */
type PathTo<T, V> = T extends readonly (infer E)[]
  ? E extends V
    ? `${number}`
    : `${number}.${PathTo<E, V>}`
  : T extends Tx | Photo
    ? never
    : T extends object
      ? { [K in keyof T & string]: T[K] extends V ? K : `${K}.${PathTo<T[K], V>}` }[keyof T & string]
      : never

const getIn = (doc: unknown, path: string) => path.split('.').reduce((v, k) => (v as Record<string, unknown>)[k], doc)
function setIn<T>(doc: T, [key, ...rest]: string[], value: unknown): T {
  const next = rest.length ? setIn((doc as Record<string, unknown>)[key], rest, value) : value
  if (Array.isArray(doc)) return doc.map((x, i) => (String(i) === key ? next : x)) as T
  return { ...doc, [key]: next }
}

export interface PageFields<T> {
  draft: T
  lang: Lang
  /** a change from the newest draft: an upload finishes long after it was started */
  update: (change: (d: T) => T) => void
  text: (path: PathTo<T, Tx>, label: string, max: number, options?: { multiline?: boolean; hint?: string; optional?: boolean }) => ReactNode
  /** a photo the website crops, with its focal point and alt text; `crop` as in FramedPhotoField */
  photo: (path: PathTo<T, FramedPhoto>, label: string, crop: string, options?: { hint?: string; slot?: string; altOptional?: string }) => ReactNode
  /** a photo that is only chosen */
  plainPhoto: (path: PathTo<T, Photo>, label: string, slot: string) => ReactNode
  /** the same text in both languages: a number, a link, a name */
  line: (path: PathTo<T, string>, label: string, options?: { hint?: string; prefix?: string; placeholder?: string; clean?: (v: string) => string }) => ReactNode
}

export function PageSettings<T>({
  pageKey,
  title,
  description,
  check,
  children,
}: {
  pageKey: PageKey
  title: string
  description: string
  /** its Publish checklist (a stable function) */
  check: (p: T) => Issue[]
  children: (f: PageFields<T>) => ReactNode
}) {
  const p = usePageEditor<T>(pageKey, check)
  const [lang, setLang] = useState<Lang>('id')

  // a failed reload must not take the form (and what was typed) away; the error screen is for a page that never opened
  if (p.error && !p.record)
    return (
      <Page title={title} aside={false}>
        <Empty title="Pengaturan tidak bisa dibuka" description={p.error.message} contents={<LinkButton href="/" icon={ArrowLeft}>Kembali ke Ringkasan</LinkButton>} />
      </Page>
    )
  const d = p.draft
  if (!d || !p.record)
    return (
      <div className="grid place-items-center py-32">
        <Loader size="lg" />
      </div>
    )

  const put = (path: string) => (value: unknown) => p.update((x) => setIn(x, path.split('.'), value))
  const fields: PageFields<T> = {
    draft: d,
    lang,
    update: p.update,
    text: (path, label, max, o = {}) => (
      <TxField field={path} label={label} required={!o.optional} multiline={o.multiline} max={max} hint={o.hint} value={getIn(d, path) as Tx} onChange={put(path)} />
    ),
    photo: (path, label, crop, o = {}) => <FramedPhotoField field={path} label={label} hint={o.hint} slot={o.slot} crop={crop} altOptional={o.altOptional} value={getIn(d, path) as FramedPhoto} onChange={put(path)} />,
    plainPhoto: (path, label, slot) => <ImageSlot field={path} label={label} aspect={slot} value={(getIn(d, path) as Photo).id} onChange={put(`${path}.id`)} />,
    line: (path, label, o = {}) => (
      <TextField field={path} label={label} required hint={o.hint} prefix={o.prefix} placeholder={o.placeholder} value={getIn(d, path) as string} onChange={(v) => put(path)(o.clean ? o.clean(v) : v)} />
    ),
  }

  return (
    <EditLangProvider value={{ lang, setLang }}>
      <SuggestContext.Provider value={{ owner: title, group: 'Halaman' }}>
        <Page
          wide
          responsiveAside
          sticky
          title={title}
          description={description}
          back={{ label: 'Ringkasan', href: '/' }}
          tabs={<LangTabs lang={lang} setLang={setLang} />}
          aside={
            <PagePublishPanel
              pageKey={pageKey}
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
          <div className="grid gap-6">{children(fields)}</div>
          <SaveBar dirty={p.unsaved} saving={p.saving} onSave={() => void p.save()} onUndo={p.undo} saved={p.record.saved ? `Tersimpan ${ago(p.record.updated_at)}` : 'Belum pernah disimpan'} />
          <LeaveDialog editor={p.leave} />
          <PreviewDialog url={p.previewUrl} onClose={p.closePreview} />
        </Page>
      </SuggestContext.Provider>
    </EditLangProvider>
  )
}
