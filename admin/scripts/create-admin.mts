/*
 * Make a dashboard account (Admin by default) without a built-in password in the repo.
 *
 *   npm run create-admin                 local database (../.wrangler/state), asks for the details
 *   npm run create-admin -- --remote     the Cloudflare database (after `npx wrangler login`)
 *   npm run create-admin -- --editor     an Editor instead of an Admin
 *
 * ADMIN_USERNAME, ADMIN_NAME and ADMIN_PASSWORD skip the questions (for scripted local setups).
 */
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
import { hashPassword } from '../worker/crypto.ts'
import { insertUserSql, USERNAME } from '../worker/accounts.ts'

const remote = process.argv.includes('--remote')
const role = process.argv.includes('--editor') ? 'editor' : 'admin'

function ask(question: string, hidden = false): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true })
  if (hidden) {
    const out = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream }
    out._writeToOutput = (s: string) => out.output.write(s.startsWith(question) ? s : '')
  }
  return new Promise((done) =>
    rl.question(question, (answer) => {
      rl.close()
      if (hidden) process.stdout.write('\n')
      done(answer)
    }),
  )
}

const username = (process.env.ADMIN_USERNAME ?? (await ask('Username: '))).trim().toLowerCase()
if (!USERNAME.test(username)) throw new Error('Username 3-32 karakter: huruf kecil, angka, titik, garis bawah atau tanda hubung.')
const name = (process.env.ADMIN_NAME ?? (await ask('Nama tampilan: '))).trim()
const password = process.env.ADMIN_PASSWORD ?? (await ask('Password (min. 8 karakter): ', true))
if (password.length < 8) throw new Error('Password minimal 8 karakter.')
if (!process.env.ADMIN_PASSWORD && (await ask('Ulangi password: ', true)) !== password) throw new Error('Password tidak sama.')

const pw = await hashPassword(password)
const dir = mkdtempSync(join(tmpdir(), 'sajiwa-admin-'))
const file = join(dir, 'user.sql')
try {
  writeFileSync(file, insertUserSql({ username, name, role, hash: pw.hash, salt: pw.salt, iter: pw.iter }))
} catch (e) {
  rmSync(dir, { recursive: true, force: true })
  throw e
}

const wrangler = fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url))
const where = remote ? ['--remote'] : ['--local', '--persist-to', fileURLToPath(new URL('../../.wrangler/state', import.meta.url))]
// the file holds the password hash: it goes away whatever happens (failure, Ctrl+C)
const cleanup = () => rmSync(dir, { recursive: true, force: true })
process.once('SIGINT', () => {
  cleanup()
  process.exit(130)
})
let status: number | null
try {
  status = spawnSync(process.execPath, [wrangler, 'd1', 'execute', 'sajiwa-auth', ...where, '--yes', '--file', file], {
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    stdio: 'inherit',
  }).status
} finally {
  cleanup()
}
if (status !== 0) process.exit(status ?? 1)
console.log(`\nAkun ${role === 'admin' ? 'Admin' : 'Editor'} "${username}" dibuat di database ${remote ? 'Cloudflare' : 'lokal'}.`)
