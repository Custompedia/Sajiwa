import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useBlocker } from 'react-router'
import type { Lang } from '../../../shared/content'
import type { Issue } from '../../../shared/checklist'
import { incompleteIssues } from './actions'
import { useToasts } from '../components/Toaster'
import { PUBLIC_SITE } from '../layout/Shell'
import { api, ApiError } from './api'
import type { PageKey, PageRecord } from './types'
import { mutate, useFetch } from './useFetch'

/*
 * The settings of one website page (Careers, Events, Projects or Brands & Materials): one document, Simpan draft and Publish only. Like the
 * record editor, nothing is saved behind the user's back and leaving with unsaved changes is held. A save answers
 * with the draft as stored (new departments, competencies and groups of materials get their keys there), which replaces the form unless
 * the user typed meanwhile.
 */
export function usePageEditor<T>(key: PageKey, check: (p: T) => Issue[]) {
  const toasts = useToasts()
  const path = `/pages/${key}`
  const { data, error } = useFetch<PageRecord<T>>(path)
  const [record, setRecord] = useState<PageRecord<T> | null>(null)
  const [draft, setDraft] = useState<T | null>(null)
  const [unsaved, setUnsaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const latest = useRef<T | null>(null)
  const version = useRef(0)
  const unsavedNow = useRef(false)
  unsavedNow.current = unsaved
  const issues = useMemo(() => (draft ? check(draft) : []), [draft, check])

  // the first answer fills the form, and so does a newer one (the cached copy comes first, the reload after it) as long
  // as nothing was typed; a reload never overwrites what is being typed
  useEffect(() => {
    if (!data || (latest.current && unsavedNow.current)) return
    setRecord(data)
    setDraft(data.draft)
    latest.current = data.draft
  }, [data])

  const update = useCallback((fn: (d: T) => T) => {
    setDraft((d) => {
      if (d === null) return d
      const next = fn(d)
      latest.current = next
      return next
    })
    version.current++
    setUnsaved(true)
  }, [])

  const save = useCallback(async () => {
    const d = latest.current
    if (!d) return false
    const v = version.current
    setSaving(true)
    try {
      const r = await api<{ updated_at: string; dirty: boolean; draft: T }>(path, { method: 'PUT', body: { content: d } })
      if (v === version.current) {
        setDraft(r.draft)
        latest.current = r.draft
        setUnsaved(false)
      }
      setRecord((x) => (x ? { ...x, saved: true, draft: r.draft, dirty: r.dirty, updated_at: r.updated_at } : x))
      mutate(path)
      mutate('/storage')
      toasts.add({ title: 'Draft tersimpan', description: 'Belum tampil di website sampai di-publish.', variant: 'success' })
      return true
    } catch (e) {
      toasts.add({ title: 'Belum tersimpan', description: (e as ApiError).message, variant: 'error' })
      return false
    } finally {
      setSaving(false)
    }
  }, [path, toasts])

  const publish = useCallback(async (onIncomplete?: (issues: Issue[]) => void) => {
    if (unsaved && !(await save())) return false
    setPublishing(true)
    try {
      const r = await api<{ published_at: string }>(`${path}/publish`, { method: 'POST' })
      setRecord((x) => (x ? { ...x, saved: true, published: latest.current, dirty: false, published_at: r.published_at } : x))
      mutate(path)
      mutate('/storage')
      toasts.add({ title: 'Sudah di-publish', description: 'Halaman di website sudah memakai pengaturan ini.', variant: 'success' })
      return true
    } catch (e) {
      // the Worker's own checklist disagreed with this one (e.g. a photo removed from Media): same popup as a local miss
      const issues = incompleteIssues(e)
      if (issues && onIncomplete) onIncomplete(issues)
      else toasts.add({ title: 'Belum bisa di-publish', description: (e as ApiError).message, variant: 'error' })
      return false
    } finally {
      setPublishing(false)
    }
  }, [path, save, toasts, unsaved])

  /** The draft on the website page, in the language being edited (saved first). */
  const preview = useCallback(
    async (lang: Lang) => {
      if (unsaved && !(await save())) return
      try {
        const r = await api<{ path: string }>(`${path}/preview`, { body: { lang } })
        setPreviewUrl(PUBLIC_SITE + r.path)
      } catch (e) {
        toasts.add({ title: 'Gagal', description: (e as ApiError).message, variant: 'error' })
      }
    },
    [path, save, toasts, unsaved],
  )

  const undo = () => {
    if (!record) return
    setDraft(record.draft)
    latest.current = record.draft
    version.current++
    setUnsaved(false)
  }

  useEffect(() => {
    if (!unsaved) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved])
  const blocker = useBlocker(({ currentLocation, nextLocation }) => unsaved && currentLocation.pathname !== nextLocation.pathname)

  /** What LeaveDialog needs. */
  const leave = { blocker, isNew: false, meta: { state: record?.published ? 'published' : 'draft' }, save, publish }

  return { record, draft, update, unsaved, saving, publishing, issues, save, publish, preview, previewUrl, closePreview: () => setPreviewUrl(null), undo, leave, error }
}
