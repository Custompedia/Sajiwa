import { useState } from 'react'
import type { Lang } from '../../../shared/content'
import type { Issue } from '../../../shared/checklist'
import { useConfirm } from '../components/Confirm'
import { PreviewDialog } from '../components/PreviewDialog'
import { useToasts } from '../components/Toaster'
import { PUBLIC_SITE } from '../layout/Shell'
import { api, ApiError } from './api'
import { KINDS } from './labels'
import type { Kind } from './types'
import { mutate } from './useFetch'

/** The Worker's publish checklist, when it refused with 400 "incomplete"; null for any other failure. */
export function incompleteIssues(e: unknown): Issue[] | null {
  const err = e as ApiError
  return err?.status === 400 && err.code === 'incomplete' && Array.isArray(err.data?.issues) && err.data.issues.length ? (err.data.issues as Issue[]) : null
}

/*
 * What can be done to an event or a role, from its list row or its editor, with the confirmations and toasts that
 * go with it. Each returns the server's answer when it went through, null or false when not.
 */
/** `onIncomplete` gets the Worker's checklist when Publish is refused for missing items (else a toast says why). */
export function useContentActions(kind: Kind, onIncomplete?: (issues: Issue[]) => void) {
  const toasts = useToasts()
  const { confirm, dialog: confirmDialog } = useConfirm()
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const { api: base, noun } = KINDS[kind]
  const isRole = kind === 'role'
  const dialog = (
    <>
      {confirmDialog}
      <PreviewDialog url={previewUrl} onClose={() => setPreviewUrl(null)} />
    </>
  )

  const refresh = () => {
    mutate(base)
    mutate('/storage')
  }
  const fail = (e: unknown, title = 'Gagal') => toasts.add({ title, description: (e as ApiError).message, variant: 'error' })

  async function run(path: string, method: string, ok: { title: string; description?: string }, failTitle?: string, incomplete?: boolean) {
    try {
      const r = await api<Record<string, unknown>>(path, { method })
      toasts.add({ ...ok, variant: 'success' })
      refresh()
      return r
    } catch (e) {
      const issues = incomplete ? incompleteIssues(e) : null
      if (issues && onIncomplete) onIncomplete(issues)
      else fail(e, failTitle)
      return null
    }
  }

  return {
    dialog,
    publish: (id: number, title: string) =>
      run(`${base}/${id}/publish`, 'POST', { title: `${noun} sudah di-publish`, description: `“${title}” sudah tampil di website.` }, 'Belum bisa di-publish', true),

    takedown: async (id: number, title: string) =>
      (await confirm({
        title: `Turunkan “${title}”?`,
        body: isRole
          ? 'Lowongan yang sudah terisi cukup diturunkan, tidak perlu dihapus. Lowongan ini hilang dari website tapi tetap tersimpan di sini dan bisa di-publish lagi.'
          : 'Acara ini hilang dari website tapi tetap tersimpan di sini dan bisa di-publish lagi kapan saja.',
        action: 'Turunkan',
      })) && run(`${base}/${id}/takedown`, 'POST', { title: `${noun} diturunkan`, description: `“${title}” tidak lagi tampil di website.` }),

    trash: async (id: number, title: string, live: boolean) =>
      (await confirm({
        title: `Pindahkan “${title}” ke Trash?`,
        body: live ? `${noun} ini sedang tayang dan akan langsung hilang dari website. Dari Trash masih bisa dipulihkan.` : 'Dari Trash masih bisa dipulihkan.',
        action: 'Pindahkan ke Trash',
        danger: live,
      })) && run(`${base}/${id}/trash`, 'POST', { title: 'Dipindahkan ke Trash', description: `“${title}”` }),

    restore: (id: number, title: string) => run(`${base}/${id}/restore`, 'POST', { title: 'Dipulihkan', description: `“${title}” kembali ke daftar dan belum tampil di website.` }),

    remove: async (id: number, title: string) =>
      (await confirm({ title: `Hapus permanen “${title}”?`, body: 'Ini tidak bisa dibatalkan. Foto-fotonya tetap ada di Media.', action: 'Hapus permanen', danger: true })) &&
      run(`${base}/${id}`, 'DELETE', { title: 'Dihapus permanen', description: `“${title}”` }),

    /** Opens the draft over the dashboard: the website page, showing this draft, in the language being edited. */
    preview: async (id: number, lang: Lang = 'id') => {
      try {
        const r = await api<{ path: string }>(`${base}/${id}/preview`, { body: { lang } })
        setPreviewUrl(PUBLIC_SITE + r.path)
      } catch (e) {
        fail(e)
      }
    },
  }
}
