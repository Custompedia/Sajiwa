import { z } from 'zod'
import { USERNAME } from './accounts'

/* What the API accepts for accounts. Content schemas join this file with their modules (plan 2). */

export const username = z.string().trim().toLowerCase().regex(USERNAME, 'Username 3-32 karakter: huruf, angka, titik, garis bawah atau tanda hubung')
export const password = z.string().min(8, 'Password minimal 8 karakter').max(200)
export const role = z.enum(['admin', 'editor'])

/** First error message of a failed parse, for a toast or a field. */
export const firstError = (e: z.ZodError) => {
  const i = e.issues[0]
  // the address explains itself; other fields keep their path so the message says which one
  const named = i && i.path.length && !(i.path.length === 1 && i.path[0] === 'slug')
  return i ? `${named ? i.path.join('.') + ': ' : ''}${i.message}` : 'Data tidak valid'
}
