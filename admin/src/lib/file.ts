import { upload } from './api'
import { mutate } from './useFetch'
import type { Uploader } from '../components/Upload'

const MAX = 25 * 1024 * 1024

export interface UploadedFile {
  id: string
  name: string
}

/** PDFs go up as they are; the Worker checks them again. */
export const PDFS: Uploader<UploadedFile> = {
  takes: (f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name),
  refuse: 'Pilih file PDF.',
  noun: 'file',
  send: async (file, onProgress) => {
    if (file.size > MAX) throw new Error('File PDF lebih dari 25 MB. Kecilkan dulu, misalnya dengan “Compress PDF”.')
    const form = new FormData()
    form.append('file', file, file.name)
    const r = await upload<UploadedFile>('/media/files', form, onProgress)
    mutate('/storage')
    return r
  },
}
