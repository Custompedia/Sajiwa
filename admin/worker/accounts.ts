/** Usernames: 3-32 characters, lower-case letters, digits, dot, underscore or hyphen. */
export const USERNAME = /^[a-z0-9._-]{3,32}$/

export interface NewAccount {
  username: string
  name: string
  role: 'admin' | 'editor'
  hash: string
  salt: string
  iter: number
}

/**
 * The INSERT for one account, for scripts/create-admin.mts (which runs it with `wrangler d1 execute`, where no values
 * can be bound). The username is checked against USERNAME, the hash and salt are base64, the name's quotes are doubled.
 */
export function insertUserSql(a: NewAccount): string {
  if (!USERNAME.test(a.username)) throw new Error('Username 3-32 karakter: huruf kecil, angka, titik, garis bawah atau tanda hubung.')
  const name = a.name.trim().slice(0, 80)
  if (!name) throw new Error('Nama wajib diisi.')
  if (!/^[A-Za-z0-9+/=]+$/.test(a.hash + a.salt) || !Number.isInteger(a.iter)) throw new Error('Hash password tidak valid.')
  const q = (s: string) => `'${s.replace(/'/g, "''")}'`
  return `INSERT INTO users (username, name, role, pw_hash, pw_salt, pw_iter) VALUES (${q(a.username)}, ${q(name)}, ${q(a.role)}, ${q(a.hash)}, ${q(a.salt)}, ${a.iter});`
}
