/*
 * Data awal: moves what the website shows without the CMS (src/lib/events.ts, src/lib/careers.ts,
 * src/lib/projects.ts, the dictionaries and their photos) into the CMS as published content.
 *
 *   npm run seed                    local database and buckets (../.wrangler/state, what `npm run dev` uses)
 *   npm run seed -- --dry-run       check the content and count what the database holds; writes nothing
 *   npm run seed -- --reset         local only: empty the content and photos first (the accounts stay)
 *   npm run seed -- --remote        the databases and buckets on Cloudflare (after `npx wrangler login`)
 *
 *   npm run seed -- --only=projects  add just the projects, their order and the projects page to a database that already
 *                                   has the rest (with --remote or --dry-run too); nothing that is there is touched
 *
 * It refuses to run on a database that already holds content (with --only=projects: projects). Ctrl+C stops it and removes the photos it wrote.
 */
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPlatformProxy, unstable_readConfig } from 'wrangler'
import { loadCms } from './lib/bundle.mjs'
import { publicPhotos } from './lib/photos.mjs'
import { counts, prepare, reset, seed } from './lib/seed-core.mjs'

const FLAGS = ['--remote', '--reset', '--dry-run', '--only=projects']
const args = process.argv.slice(2)
const [remote, wipe, dry, onlyProjects] = FLAGS.map((f) => args.includes(f))

const configPath = fileURLToPath(new URL('../wrangler.jsonc', import.meta.url))
const BINDINGS = ['CONTENT_DB', 'MEDIA_DB', 'MEDIA', 'ORIGINALS']

/** The local stores, or Cloudflare's through remote bindings (the same calls either way). AUTH_DB is never opened. */
async function open() {
  const config = unstable_readConfig({ config: configPath }, { hideWarnings: true })
  const d1 = config.d1_databases.filter((d) => BINDINGS.includes(d.binding))
  const r2 = config.r2_buckets.filter((b) => BINDINGS.includes(b.binding))
  if (remote && d1.some((d) => !d.database_id || d.database_id.startsWith('00000000'))) throw new Error('ID database di admin/wrangler.jsonc masih sementara. Buat dulu database-nya di Cloudflare (Rencana 4).')

  const dir = await mkdtemp(join(tmpdir(), 'sajiwa-seed-'))
  try {
    const file = join(dir, 'wrangler.json')
    await writeFile(
      file,
      JSON.stringify({
        name: 'sajiwa-seed',
        compatibility_date: config.compatibility_date,
        ...(config.account_id ? { account_id: config.account_id } : {}),
        d1_databases: d1.map((d) => ({
          binding: d.binding,
          database_name: d.database_name,
          database_id: d.database_id,
          // without preview_database_id a remote binding can only mean the real database
          ...(remote ? { remote: true } : { preview_database_id: d.preview_database_id }),
        })),
        r2_buckets: r2.map((b) => ({ binding: b.binding, bucket_name: b.bucket_name, ...(remote ? { remote: true } : {}) })),
      }),
    )
    const proxy = await getPlatformProxy({
      configPath: file,
      persist: remote ? false : { path: fileURLToPath(new URL('../../.wrangler/state/v3', import.meta.url)) },
      remoteBindings: remote,
    })
    // what was written is written: trouble while closing is only a warning
    const close = async () => {
      for (const step of [() => proxy.dispose(), () => rm(dir, { recursive: true, force: true })]) await step().catch((e) => console.warn(`Penutupan: ${e.message}`))
    }
    return { stores: proxy.env, close }
  } catch (error) {
    await rm(dir, { recursive: true, force: true })
    throw error
  }
}

const say = (n) => `${n.events} acara, ${n.roles} lowongan, ${n.projects} proyek, ${n.pages} halaman, ${n.media} foto`
const where = remote ? 'Cloudflare' : 'lokal'

async function main() {
  const unknown = args.filter((a) => !FLAGS.includes(a))
  if (unknown.length) throw new Error(`Pilihan tidak dikenal: ${unknown.join(', ')}. Yang ada: ${FLAGS.join(', ')}.`)
  // `npm run seed --remote` without the extra `--`: npm keeps the flag to itself
  const swallowed = FLAGS.filter((f) => {
    const [name, value = 'true'] = f.slice(2).split('=')
    return !args.includes(f) && process.env[`npm_config_${name.replace('-', '_')}`] === value
  })
  if (swallowed.length) throw new Error(`Pilihan harus ditulis setelah "--": npm run seed -- ${swallowed.join(' ')}`)
  if (wipe && onlyProjects) throw new Error('--reset mengosongkan semua konten, tidak bisa bersama --only=projects.')
  if (remote && wipe) throw new Error('--reset hanya untuk database lokal, tidak bisa bersama --remote.')

  const cms = await loadCms()
  const prepared = await prepare(cms, publicPhotos, { only: onlyProjects ? 'projects' : undefined })
  console.log(`Data awal lolos pemeriksaan: ${say({ events: prepared.events.length, roles: prepared.roles.length, projects: prepared.projects.length, pages: Object.keys(prepared.pages).length, media: prepared.photos.length })}.`)

  const { stores, close } = await open()
  try {
    const before = await counts(stores).catch((cause) => {
      throw new Error(`Tabel di database ${where} tidak terbaca. Jalankan dulu npm run db:migrate:${remote ? 'remote' : 'local'}.`, { cause })
    })
    console.log(`Isi database ${where} sekarang: ${say(before)}.`)
    if (dry) return
    if (wipe) {
      await reset(stores, { cms })
      console.log('Konten dan foto lokal dikosongkan. Akun tidak disentuh.')
    }
    const stop = new AbortController()
    process.once('SIGINT', () => {
      console.log('\nBerhenti, membersihkan foto yang sudah ditulis...')
      stop.abort(new Error('Dihentikan.'))
    })
    const after = await seed(stores, prepared, { cms, photos: publicPhotos, log: console.log, signal: stop.signal, settle: remote ? 5000 : 0 })
    console.log(`Selesai. Isi database ${where}: ${say(after)}. Yang baru diisi langsung tayang.`)
  } finally {
    await close()
  }
}

try {
  await main()
} catch (error) {
  console.error(`\n${error.message}`)
  if (error.cause) console.error(error.cause)
  if (/sudah berisi/.test(error.message) && !remote) console.error('Untuk mengosongkan konten lokal lalu mengisi ulang: npm run seed -- --reset')
  process.exitCode = 1
}
