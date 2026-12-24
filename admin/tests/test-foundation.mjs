import assert from 'node:assert/strict'
import { addUser, client, cleanupMedia, imageForm, makeEnv, pruneAuth, setupCache } from './harness.mjs'

setupCache()
const env = await makeEnv()
const checks = []
const check = (name) => (checks.push(name), console.log('PASS', name))

const admin = client(env)
const hit = async (c, method, path, body, status = 200) => {
  const r = await c.request(method, path, body)
  assert.equal(r.status, status, `${method} ${path}: ${JSON.stringify(r.data)}`)
  return r.data
}

// --- sign-in --------------------------------------------------------------------------------------------------------
assert.equal((await admin.request('GET', '/api/media', undefined, { auth: false })).status, 401)
check('unauthenticated access rejected')

assert.equal((await admin.login('custompedia', '12345')).status, 401)
check('no built-in account (custompedia / 12345 does not exist)')

const adminId = await addUser(env, { username: 'sajiwa', name: 'Sajiwa Admin', role: 'admin', password: 'rahasia-123' })
assert.equal((await admin.login('sajiwa', 'rahasia-123')).status, 200)
assert.equal((await hit(admin, 'GET', '/api/auth/me')).user.role, 'admin')
check('account from create-admin signs in')

assert.equal((await admin.request('POST', '/api/auth/logout', undefined, { header: false })).status, 403)
check('changes without the dashboard header are refused')

// --- lockout ----------------------------------------------------------------------------------------------------------
const editorId = await addUser(env, { username: 'editor', role: 'editor', password: 'editor-123' })
const ed = client(env)
for (let i = 1; i <= 4; i++) assert.equal((await ed.login('editor', 'salah')).status, 401)
assert.equal((await ed.login('editor', 'salah')).status, 423)
assert.equal((await ed.login('editor', 'editor-123')).status, 423)
await hit(admin, 'POST', `/api/users/${editorId}/unlock`)
assert.equal((await ed.login('editor', 'editor-123')).status, 200)
check('five wrong passwords lock the account; an admin unlocks it')

// parallel wrong passwords must not slip past the lock
await addUser(env, { username: 'racer', role: 'editor', password: 'racer-12345' })
const racers = await Promise.all(Array.from({ length: 12 }, () => client(env).login('racer', 'salah')))
const racerRow = env.AUTH_DB.db.prepare("SELECT failed_attempts, locked_at FROM users WHERE username = 'racer'").get()
assert.ok(racerRow.locked_at, 'racer is locked')
assert.equal(racerRow.failed_attempts, 5, 'no more than 5 attempts are ever reserved')
assert.ok(racers.every((r) => r.status === 401 || r.status === 423))
assert.equal(racers.filter((r) => r.status === 423).length, 1, 'only the request that locked it says so')
assert.equal((await client(env).login('racer', 'racer-12345')).status, 423)
assert.equal((await client(env).login('racer', 'salah')).status, 401) // the lock is only revealed to the right password
check('parallel wrong passwords still lock the account after five')

const unknown = await client(env).login('tidak-ada', 'salah')
const known = await client(env).login('sajiwa', 'salah-lagi')
assert.equal(unknown.status, 401)
assert.equal(known.status, 401)
assert.deepEqual(unknown.data, known.data)
assert.ok(!('remaining' in known.data))
check('unknown and known usernames get the same answer (no attempts counter)')

await hit(admin, 'POST', `/api/users/${adminId}/unlock`) // the failed sign-in above counted once

// a wrong "current password" counts toward the lock too
await addUser(env, { username: 'pwtry', role: 'editor', password: 'pwtry-12345' })
const pwtry = client(env)
await pwtry.login('pwtry', 'pwtry-12345')
for (let i = 1; i <= 4; i++) assert.equal((await pwtry.request('POST', '/api/auth/password', { current: 'salah', next: 'baru-123456' })).status, 400)
assert.equal((await pwtry.request('POST', '/api/auth/password', { current: 'salah', next: 'baru-123456' })).status, 423)
assert.equal((await pwtry.request('GET', '/api/auth/me')).status, 401)
assert.equal((await client(env).login('pwtry', 'pwtry-12345')).status, 423)
check('five wrong current passwords on the change-password form lock the account')

// --- roles ------------------------------------------------------------------------------------------------------------
assert.equal((await ed.request('GET', '/api/users')).status, 403)
assert.equal((await ed.request('GET', '/api/media')).status, 200)
check('editor manages content, not accounts')

const demote = await admin.request('PATCH', `/api/users/${adminId}`, { role: 'editor' })
assert.equal(demote.status, 400)
assert.equal(demote.data.error, 'last_admin')
check('the last admin cannot be demoted')

// A second admin makes room. The early "is this the last admin?" check can be stale when two requests overlap, so the
// competing change is slipped in right after that check (what a parallel request would do) and the SQL guard must hold.
const second = await addUser(env, { username: 'admin2', role: 'admin', password: 'admin2-12345' })
const activeAdmins = () => env.AUTH_DB.db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND disabled = 0").get().n
const afterAdminCount = (competitor) => {
  const prepare = env.AUTH_DB.prepare.bind(env.AUTH_DB)
  env.AUTH_DB.prepare = (sql) => {
    const st = prepare(sql)
    if (!/^SELECT COUNT\(\*\) AS n FROM users WHERE role = 'admin'/.test(sql)) return st
    return { first: async () => { const r = await st.first(); env.AUTH_DB.prepare = prepare; competitor(); return r } }
  }
}
const demoteOther = () => env.AUTH_DB.db.prepare("UPDATE users SET role = 'editor' WHERE id = ?").run(adminId)
afterAdminCount(demoteOther)
const raceDisable = await admin.request('PATCH', `/api/users/${second}`, { disabled: true })
assert.equal(raceDisable.status, 400)
assert.equal(raceDisable.data.error, 'last_admin')
assert.equal(env.AUTH_DB.db.prepare('SELECT disabled FROM users WHERE id = ?').get(second).disabled, 0)
env.AUTH_DB.db.prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(adminId)
afterAdminCount(demoteOther)
const raceDelete = await admin.request('DELETE', `/api/users/${second}`)
assert.equal(raceDelete.status, 400)
assert.equal(raceDelete.data.error, 'last_admin')
assert.ok(env.AUTH_DB.db.prepare('SELECT 1 FROM users WHERE id = ?').get(second))
env.AUTH_DB.db.prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(adminId)
assert.equal((await admin.request('DELETE', `/api/users/${second}`)).status, 200) // with a real spare admin it still works
assert.equal(activeAdmins(), 1)
check('the last-admin guard also holds when another request changes things after the early check')

const dup = await admin.request('POST', '/api/users', { username: 'editor', name: 'Dup', role: 'editor', password: 'dup-12345678' })
assert.equal(dup.status, 409)
assert.equal(dup.data.error, 'taken')
const dupProfile = await admin.request('PATCH', '/api/auth/profile', { username: 'editor' })
assert.equal(dupProfile.status, 409)
check('a taken username answers 409 on create and on profile change')

// --- sessions ---------------------------------------------------------------------------------------------------------
const elsewhere = client(env)
await elsewhere.login('editor', 'editor-123')
await hit(ed, 'POST', '/api/auth/password', { current: 'editor-123', next: 'editor-456' })
assert.equal((await elsewhere.request('GET', '/api/auth/me')).status, 401)
assert.equal((await ed.request('GET', '/api/auth/me')).status, 200)
check('a new password signs out every other session')

await hit(ed, 'POST', '/api/auth/logout')
assert.equal((await ed.request('GET', '/api/auth/me')).status, 401)
check('logout ends the session')

// --- media ------------------------------------------------------------------------------------------------------------
const up = await hit(admin, 'POST', '/api/media', imageForm('poster grand opening.jpg'), 201)
assert.match(up.id, /^poster-grand-opening-[a-z0-9]{6}$/)
assert.ok(env.MEDIA.objects.has(`media/${up.id}-640.webp`))
assert.ok(env.ORIGINALS.objects.size === 1)
const served = await admin.request('GET', `/media/${up.id}-640.webp`, undefined, { auth: false })
assert.equal(served.status, 200)
assert.equal(served.res.headers.get('content-type'), 'image/webp')
assert.match(served.res.headers.get('cache-control'), /immutable/)
assert.equal(served.res.headers.get('x-content-type-options'), 'nosniff')
check('upload stores the sizes and the original; /media serves them')

// upload validation
const bad = async (form) => (await admin.request('POST', '/api/media', form)).status
assert.equal(await bad(imageForm('x.jpg', '{not json')), 400)
assert.equal(await bad(imageForm('x.jpg', { sizes: [7, 7] }, [7])), 400)
assert.equal(await bad(imageForm('x.jpg', { w: 2400, sizes: [640, 2400] }, [640, 2400])), 400)
assert.equal(await bad(imageForm('x.jpg', { w: 900, sizes: [900, 640] }, [640, 900])), 400)
assert.equal(await bad(imageForm('x.jpg', { w: 900, sizes: [640] }, [640])), 400)
assert.equal(await bad(imageForm('x.jpg', { w: 900, sizes: [700, 900] }, [700, 900])), 400)
const odd = await hit(admin, 'POST', '/api/media', imageForm('odd.jpg', { w: 900, h: 600, sizes: [640, 900] }, [640, 900]), 201)
assert.deepEqual(odd.s, [640, 900])
await hit(admin, 'DELETE', `/api/media/${odd.id}`)
check('upload rejects unreadable meta and odd size lists; a valid [640, 900] passes')

// a failed upload leaves nothing behind in R2
const mediaBefore = env.MEDIA.objects.size
const putOriginal = env.ORIGINALS.put
env.ORIGINALS.put = async () => { throw new Error('boom') }
assert.equal(await bad(imageForm('boom.jpg')), 500)
env.ORIGINALS.put = putOriginal
assert.equal(env.MEDIA.objects.size, mediaBefore)
assert.equal(env.MEDIA_DB.db.prepare("SELECT COUNT(*) AS n FROM media WHERE filename = 'boom.jpg'").get().n, 0)
check('a failed upload removes the files it already wrote')

env.CONTENT_DB.db
  .prepare('INSERT INTO events (slug, title, starts_at, draft) VALUES (?, ?, ?, ?)')
  .run('grand-opening', 'Grand Opening', '2026-10-23T13:30:00+07:00', JSON.stringify({ poster: up.id }))
const listed = (await hit(admin, 'GET', '/api/media')).items.find((m) => m.id === up.id)
assert.deepEqual(listed.usedIn, [{ title: 'Grand Opening', group: 'Events', kind: 'event' }])
assert.equal((await admin.request('DELETE', `/api/media/${up.id}`)).status, 409)
check('a photo in use cannot be deleted, and the list says where it is used')

env.CONTENT_DB.db.prepare("UPDATE events SET state = 'trashed', draft = '{}', published = ?").run(JSON.stringify({ poster: up.id }))
assert.equal((await admin.request('DELETE', `/api/media/${up.id}`)).status, 409)
env.CONTENT_DB.db.prepare('UPDATE events SET published = NULL').run()
await hit(admin, 'DELETE', `/api/media/${up.id}`)
assert.ok(!env.MEDIA.objects.has(`media/${up.id}-640.webp`))
check('a photo of content in Trash stays until no record mentions it')

// weekly cleanup: used images stay, unused ones go only after a full week without use
const WEEK_AGO = '2020-01-01T00:00:00.000Z'
const addMedia = async (e, id, { created = WEEK_AGO, unused = null } = {}) => {
  e.MEDIA_DB.db.prepare("INSERT INTO media (id, filename, w, h, color, sizes, created_at, unused_since) VALUES (?, ?, 640, 800, '#000000', '[640]', ?, ?)").run(id, id, created, unused)
  await e.MEDIA.put(`media/${id}-640.webp`, new Uint8Array([1]))
}
const gone = (e, id) => !e.MEDIA.objects.has(`media/${id}-640.webp`) && !e.MEDIA_DB.db.prepare('SELECT 1 FROM media WHERE id = ?').get(id)
const unusedSince = (e, id) => e.MEDIA_DB.db.prepare('SELECT unused_since FROM media WHERE id = ?').get(id).unused_since

for (const id of ['in-draft', 'in-published', 'in-trash']) await addMedia(env, id, { unused: WEEK_AGO })
await addMedia(env, 'dead-old', { unused: WEEK_AGO })
await addMedia(env, 'never-marked')
await addMedia(env, 'fresh-unused', { created: new Date().toISOString() })
await addMedia(env, 'used-again', { unused: WEEK_AGO })
const ins = env.CONTENT_DB.db.prepare('INSERT INTO events (slug, title, starts_at, state, draft, published) VALUES (?, ?, ?, ?, ?, ?)')
ins.run('e-draft', 'Draft', '2026-10-23', 'draft', JSON.stringify({ poster: 'in-draft' }), null)
ins.run('e-pub', 'Pub', '2026-10-23', 'published', '{}', JSON.stringify({ poster: 'in-published' }))
ins.run('e-trash', 'Trash', '2026-10-23', 'trashed', '{}', JSON.stringify({ poster: 'in-trash' }))
ins.run('e-again', 'Again', '2026-10-23', 'draft', JSON.stringify({ poster: 'used-again' }), null)
assert.equal(await cleanupMedia(env), 1)
for (const id of ['in-draft', 'in-published', 'in-trash', 'never-marked', 'fresh-unused', 'used-again']) assert.ok(!gone(env, id), id)
assert.ok(gone(env, 'dead-old'))
for (const id of ['in-draft', 'in-published', 'in-trash', 'used-again']) assert.equal(unusedSince(env, id), null, `${id} is back in use`)
assert.ok(unusedSince(env, 'never-marked'), 'first run only marks it')
assert.ok(unusedSince(env, 'fresh-unused'))
assert.equal(await cleanupMedia(env), 0) // marked just now: still not a week
// PDFs go the same way
const oldDay = '2020-01-01T00:00:00.000Z'
const putFile = async (id, unused) => {
  env.MEDIA_DB.db.prepare('INSERT INTO files (id, filename, bytes, created_at, unused_since) VALUES (?, ?, 1, ?, ?)').run(id, id, oldDay, unused)
  await env.MEDIA.put(`media/${id}.pdf`, new Uint8Array([1]))
}
await putFile('pdf-dipakai', oldDay)
await putFile('pdf-lama', oldDay)
await putFile('pdf-baru', null)
env.CONTENT_DB.db.prepare("INSERT INTO brands (slug, state, title, category, draft) VALUES ('b', 'draft', 'B', '', ?)").run(JSON.stringify({ catalogues: [{ file: 'pdf-dipakai' }] }))
assert.equal(await cleanupMedia(env), 1)
const fileRow = (id) => env.MEDIA_DB.db.prepare('SELECT unused_since FROM files WHERE id = ?').get(id)
assert.deepEqual([fileRow('pdf-lama'), fileRow('pdf-dipakai').unused_since, !!fileRow('pdf-baru').unused_since], [undefined, null, true])
assert.deepEqual(['pdf-lama', 'pdf-dipakai', 'pdf-baru'].map((id) => env.MEDIA.objects.has(`media/${id}.pdf`)), [false, true, true])
check('the weekly cleanup treats PDFs like photos')
check('weekly cleanup keeps used photos (draft, published, Trash), marks unused ones and removes them only after a week')

const empty = await makeEnv()
await addMedia(empty, 'orphan', { unused: WEEK_AGO })
assert.equal(await cleanupMedia(empty), 0)
assert.ok(!gone(empty, 'orphan'))
check('cleanup deletes nothing while the content database is empty (misconfiguration guard)')

// the cron also sweeps expired sessions and old failed-login records
const soon = new Date(Date.now() + 864e5).toISOString()
const past = new Date(Date.now() - 864e5).toISOString()
env.AUTH_DB.db.prepare("INSERT INTO sessions (id, user_id, expires_at) VALUES ('s-old', ?, ?), ('s-new', ?, ?)").run(adminId, past, adminId, soon)
env.AUTH_DB.db.prepare("DELETE FROM login_failures").run()
env.AUTH_DB.db.prepare("INSERT INTO login_failures (ip, at) VALUES ('1.1.1.1', ?), ('1.1.1.1', ?)").run(new Date(Date.now() - 2 * 864e5).toISOString(), new Date().toISOString())
await pruneAuth(env)
assert.deepEqual(env.AUTH_DB.db.prepare("SELECT id FROM sessions WHERE id IN ('s-old', 's-new')").all().map((r) => r.id), ['s-new'])
assert.equal(env.AUTH_DB.db.prepare('SELECT COUNT(*) AS n FROM login_failures').get().n, 1)
check('pruneAuth drops expired sessions and day-old failed sign-ins')

// --- overview ---------------------------------------------------------------------------------------------------------
const storage = await hit(admin, 'GET', '/api/storage')
assert.equal(storage.events.trashed, 2) // the grand-opening record and the cleanup test's trashed one
assert.equal(storage.roles.draft, 0)
assert.deepEqual(storage.databases.map((d) => d.name), ['sajiwa-content', 'sajiwa-media', 'sajiwa-auth'])
check('storage overview counts events and roles per state')

console.log(`\n${checks.length} checks passed`)
