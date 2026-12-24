import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useBlocker, useNavigate } from 'react-router'
import type { RecordState } from '../../../shared/content'
import type { Issue } from '../../../shared/checklist'
import { useToasts } from '../components/Toaster'
import { api, ApiError } from './api'
import { KINDS } from './labels'
import type { ContentRecord, Kind } from './types'
import { mutate } from './useFetch'

type Meta<T> = Omit<ContentRecord<T>, 'draft'>

/*
 * The editing life of one record of any kind (adapted from Kadanglabo).
 * - Changes stay on the page until "Simpan draft" or "Publish" (saved, then put live). Nothing is saved behind the
 *   user's back.
 * - Leaving with unsaved changes is held: the leave dialog offers to stay, discard, save as draft or save and publish.
 * - `check` is the Worker's publish checklist (shared/checklist.ts), run here as the user types.
 * The editor page keys this by id, so /events/new and /events/12 never share state.
 */
export function useRecordEditor<T extends { slug: string }>(kind: Kind, id: string | undefined, blank: () => T, check: (d: T) => Issue[]) {
  const navigate = useNavigate()
  const toasts = useToasts()
  const { api: base, route } = KINDS[kind]
  const isNew = !id || id === 'new'

  const [draft, setDraftState] = useState<T | null>(() => (isNew ? blank() : null))
  const [meta, setMeta] = useState<Meta<T> | null>(null)
  const [error, setError] = useState<ApiError | null>(null)
  const [unsaved, setUnsaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const latest = useRef<T | null>(draft)
  const version = useRef(0)
  // set just before the move from /new to the saved record's own address, which is not a departure
  const skipGuard = useRef(false)
  const issues = useMemo(() => (draft ? check(draft) : []), [draft, check])

  useEffect(() => {
    if (isNew) return
    let gone = false
    api<ContentRecord<T>>(`${base}/${id}`)
      .then((r) => {
        if (gone) return
        const { draft: d, ...m } = r
        setDraftState(d)
        latest.current = d
        setMeta(m)
        setSavedAt(r.updated_at)
      })
      .catch((e) => !gone && setError(e))
    return () => {
      gone = true
    }
  }, [base, id, isNew])

  const save = useCallback(
    async (opts: { quiet?: boolean } = {}) => {
      const d = latest.current
      if (!d) return false
      const v = version.current
      setSaving(true)
      try {
        if (isNew) {
          const r = await api<{ id: number }>(base, { body: { content: d } })
          setUnsaved(false)
          setSaveError(null)
          mutate(base)
          mutate('/storage')
          toasts.add({ title: 'Draft tersimpan', description: 'Belum tampil di website sampai di-publish.', variant: 'success' })
          skipGuard.current = true
          navigate(`${route}/${r.id}`, { replace: true })
          return true
        }
        const r = await api<{ updated_at: string; dirty: boolean }>(`${base}/${id}`, { method: 'PUT', body: { content: d } })
        if (v === version.current) setUnsaved(false)
        setSavedAt(r.updated_at)
        setSaveError(null)
        setMeta((m) => (m ? { ...m, slug: d.slug, dirty: r.dirty ? 1 : 0, updated_at: r.updated_at } : m))
        mutate(base)
        mutate('/storage')
        return true
      } catch (e) {
        const msg = (e as ApiError).message
        setSaveError(msg)
        if (!opts.quiet) toasts.add({ title: 'Belum tersimpan', description: msg, variant: 'error' })
        return false
      } finally {
        setSaving(false)
      }
    },
    [base, id, isNew, navigate, route, toasts],
  )

  /** Change the draft (a function of the current one); saved when Simpan draft or Publish is pressed. */
  const update = useCallback((fn: (d: T) => T) => {
    setDraftState((d) => {
      if (!d) return d
      const next = fn(d)
      latest.current = next
      return next
    })
    version.current++
    setUnsaved(true)
  }, [])

  // closing the tab with unsaved work
  useEffect(() => {
    if (!unsaved) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved])
  // leaving inside the dashboard with unsaved changes: held until the leave dialog decides (LeaveDialog)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => unsaved && !skipGuard.current && currentLocation.pathname !== nextLocation.pathname,
  )

  /** Save, then put live (the leave dialog's "Simpan & Publish"). True when it went through. */
  const publish = useCallback(async () => {
    if (isNew) return false
    if (unsaved && !(await save())) return false
    try {
      const r = await api<{ published_at: string }>(`${base}/${id}/publish`, { method: 'POST' })
      setMeta((m) => (m ? { ...m, state: 'published', published_at: r.published_at, dirty: 0, published: latest.current } : m))
      mutate(base)
      mutate('/storage')
      toasts.add({ title: 'Sudah di-publish', description: 'Perubahannya sudah tampil di website.', variant: 'success' })
      return true
    } catch (e) {
      toasts.add({ title: 'Belum bisa di-publish', description: (e as ApiError).message, variant: 'error' })
      return false
    }
  }, [base, id, isNew, save, toasts, unsaved])

  const setState = (state: RecordState, extra: Partial<Meta<T>> = {}) => setMeta((m) => (m ? { ...m, state, ...extra } : m))

  return { draft, update, meta, setState, error, unsaved, saving, savedAt, saveError, issues, save, publish, isNew, blocker }
}
