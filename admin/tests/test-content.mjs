import assert from 'node:assert/strict'
import {
  addUser,
  assignKeys,
  blankCareersPage,
  blankEvent,
  blankEventsPage,
  blankRole,
  careersPageIssues,
  CENTER,
  client,
  eventIssues,
  eventsPageIssues,
  imageForm,
  issuesMessage,
  issueText,
  makeEnv,
  roleIssues,
  setupCache,
} from './harness.mjs'

/* The content modules: the publish checklist (shared/checklist.ts) on its own, then the real Worker routes. */

const checks = []
const check = (name) => (checks.push(name), console.log('PASS', name))
const T = (en, id = en) => ({ en, id })
/** Every empty text of a draft filled in both languages: a complete record without spelling out each field. */
const fillTx = (v) => {
  if (Array.isArray(v)) return v.map(fillTx)
  if (v && typeof v === 'object') {
    const keys = Object.keys(v)
    if (keys.length === 2 && 'en' in v && 'id' in v) return { en: v.en || 'Isi EN', id: v.id || 'Isi ID' }
    return Object.fromEntries(keys.map((k) => [k, fillTx(v[k])]))
  }
  return v
}
const fields = (issues) => issues.map((i) => i.field)

// --- checklist ----------------------------------------------------------------------------------------------------
const bare = eventIssues({ ...blankEvent(), slug: 'talk-material', title: T('', 'Bincang Material') })
assert.deepEqual(bare.find((i) => i.field === 'title').langs, ['en'])
assert.deepEqual(bare.find((i) => i.field === 'summary').langs, ['id', 'en'])
assert.ok(fields(bare).includes('poster'))
assert.equal(issueText(bare.find((i) => i.field === 'title')), 'Judul: EN belum diisi')
assert.equal(issueText(bare.find((i) => i.field === 'summary')), 'Ringkasan: ID & EN belum diisi')
assert.match(issuesMessage(bare), /^Lengkapi dulu: Judul: EN belum diisi; Ringkasan: ID & EN belum diisi; .+ dan \d+ lainnya\.$/)
check('event checklist names every empty text and the language still missing')

const fullEvent = () =>
  fillTx({ ...blankEvent(), slug: 'talk-material', title: T('Material Talk', 'Bincang Material'), poster: { id: 'poster-abc123', alt: T(''), focus: CENTER } })
assert.deepEqual(eventIssues(fullEvent()), [])
assert.deepEqual(fields(eventIssues({ ...fullEvent(), endsAt: '2000-01-01T10:00:00+07:00' })), ['endsAt'])
assert.deepEqual(fields(eventIssues({ ...fullEvent(), hosts: [] })), ['hosts'])
const halfSection = eventIssues({ ...fullEvent(), sections: [{ title: T('Agenda'), text: T(''), list: T('Registrasi', '') }] })
assert.deepEqual(halfSection.map((i) => [i.field, i.langs]), [['sections.0.text', ['id']]])
const badSession = { name: 'Talkshow', startsAt: '2026-10-23T16:00:00+07:00', endsAt: '2026-10-23T15:00:00+07:00', format: 'hybrid', speakers: [] }
assert.deepEqual(fields(eventIssues({ ...fullEvent(), sessions: [badSession] })), ['sessions.0'])
assert.deepEqual(fields(eventIssues({ ...fullEvent(), gallery: [{ id: 'doc-abc123', alt: T('Doc', '') }] })), ['gallery.0.alt'])
check('a complete event has no issues; end before start, no host, half-filled sections, sessions and gallery alt are caught')

const blankC = blankCareersPage()
const careersFull = (photos = { hero: 'hero-abc123', benefit: 'benefit-abc123' }) =>
  fillTx({
    ...blankC,
    hero: { ...blankC.hero, photo: { id: photos.hero, alt: T(''), focus: { x: 50, y: 60 } } },
    intro: { ...blankC.intro, missions: [{ title: T(''), text: T('') }] },
    values: { ...blankC.values, items: [{ letter: 'I', title: T(''), behaviours: T(''), competencies: [{ key: '', name: 'Creative Thinking', text: T('') }] }] },
    benefits: { ...blankC.benefits, photo: { id: photos.benefit, alt: T(''), focus: CENTER }, items: [{ title: T(''), text: T('') }] },
    process: { ...blankC.process, steps: [{ title: T(''), text: T('') }] },
    departments: [{ key: '', label: T('Sales', 'Penjualan') }],
    apply: {
      ...blankC.apply,
      channels: ['whatsapp', 'email'],
      email: 'careers@sajiwa.co.id',
      message: T('Hello Sajiwa, I am applying for {role}', 'Halo Sajiwa, saya melamar {role}'),
      subject: T('Application: {role}', 'Lamaran: {role}'),
    },
  })
assert.deepEqual(careersPageIssues(assignKeys(careersFull())), []) // keys are given on save; a Publish always sees them
const keyed = assignKeys(careersFull())
assert.equal(keyed.departments[0].key, 'sales')
assert.equal(keyed.values.items[0].competencies[0].key, 'creative-thinking')
const twice = assignKeys({ ...keyed, departments: [...keyed.departments, { key: '', label: T('Sales', 'Penjualan') }] })
assert.deepEqual(twice.departments.map((d) => d.key), ['sales', 'sales-2'])
assert.deepEqual(assignKeys({ ...twice, departments: twice.departments.map((d) => ({ ...d, label: T('Renamed') })) }).departments.map((d) => d.key), ['sales', 'sales-2'])
check('assignKeys gives departments and competencies a unique key from their name, and never changes it afterwards')

const keyedFull = assignKeys(careersFull())
const noRoleTag = careersPageIssues({ ...keyedFull, apply: { ...keyedFull.apply, message: T('Hello', 'Halo {role}') } })
assert.deepEqual(noRoleTag.map((i) => [i.field, i.langs]), [['apply.message', ['en']]])
assert.match(issueText(noRoleTag[0]), /\{role\}/)
assert.deepEqual(fields(careersPageIssues({ ...keyedFull, departments: [] })), ['departments'])
assert.deepEqual(fields(careersPageIssues({ ...keyedFull, apply: { ...keyedFull.apply, email: '' } })), ['apply.email'])
assert.ok(fields(careersPageIssues(blankCareersPage())).includes('hero.photo'))
check('careers page checklist: texts in both languages, photos, departments, the email, {role} in the templates')

const role = fillTx({ ...blankRole(), slug: 'material-consultant', title: T('Material Consultant'), department: 'sales', competencies: ['creative-thinking'] })
assert.deepEqual(roleIssues(role, keyed), [])
assert.deepEqual(fields(roleIssues(role, null)), ['department'])
assert.deepEqual(fields(roleIssues({ ...role, department: 'design' }, keyed)), ['department'])
assert.deepEqual(fields(roleIssues({ ...role, competencies: ['nope'] }, keyed)), ['competencies'])
assert.deepEqual(fields(roleIssues({ ...role, duties: T('Visit studios', '') }, keyed)), ['duties'])
check('role checklist: texts, and a department and competencies the live careers page defines')

const ep = blankEventsPage()
assert.ok(fields(eventsPageIssues(ep)).includes('hero.photo'))
assert.deepEqual(eventsPageIssues(fillTx({ ...ep, hero: { ...ep.hero, photo: { id: 'hero-abc123', alt: T(''), focus: CENTER } } })), [])
check('events page checklist')

// --- API ----------------------------------------------------------------------------------------------------------
setupCache()
const env = await makeEnv()
const admin = client(env)
const hit = async (c, method, path, body, status = 200) => {
  const r = await c.request(method, path, body)
  assert.equal(r.status, status, `${method} ${path}: ${JSON.stringify(r.data)}`)
  return r.data
}
const version = () => env.CONTENT_DB.db.prepare("SELECT value FROM meta WHERE key = 'version'").get().value
const row = (table, id) => env.CONTENT_DB.db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id)

for (const path of ['/api/events', '/api/roles', '/api/pages/careers']) assert.equal((await admin.request('GET', path, undefined, { auth: false })).status, 401)
assert.equal((await admin.request('POST', '/api/events', { content: {} }, { header: false })).status, 403)
check('content routes need a session, and changes need the dashboard header')

await addUser(env, { username: 'sajiwa', name: 'Sajiwa Admin', role: 'admin', password: 'rahasia-123' })
await addUser(env, { username: 'editor', name: 'Editor', role: 'editor', password: 'editor-123' })
assert.equal((await admin.login('sajiwa', 'rahasia-123')).status, 200)
const ed = client(env)
assert.equal((await ed.login('editor', 'editor-123')).status, 200)
for (const path of ['/api/events/abc', '/api/events/-1', '/api/events/1.5', '/api/roles/abc']) {
  const r = await admin.request('GET', path)
  assert.equal(r.status, 404, path)
  assert.equal(r.data.error, 'not_found')
}
check('a non-numeric or non-positive id is a 404 "tidak ditemukan", not a server error')
const upload = async (name) => (await hit(admin, 'POST', '/api/media', imageForm(name), 201)).id
const posterId = await upload('poster.jpg')
const docId = await upload('dokumentasi.jpg')
const heroId = await upload('hero.jpg')
const benefitId = await upload('benefit.jpg')
const eventsHeroId = await upload('events-hero.jpg')
const spareId = await upload('cadangan.jpg')

// --- events: the life of a record ---------------------------------------------------------------------------------
const { id: ev } = await hit(admin, 'POST', '/api/events', { content: { ...blankEvent(), slug: 'talk-material', title: T('', 'Bincang Material') } }, 201)
assert.equal(row('events', ev).state, 'draft')
assert.equal(row('events', ev).title, 'Bincang Material')
const refused = await admin.request('POST', `/api/events/${ev}/publish`)
assert.equal(refused.status, 400)
assert.equal(refused.data.error, 'incomplete')
assert.deepEqual(refused.data.issues.find((i) => i.field === 'title').langs, ['en'])
assert.match(refused.data.message, /^Lengkapi dulu: Judul: EN belum diisi/)
assert.equal(row('events', ev).state, 'draft')
check('Publish is refused while a text is empty in either language, with the list of what is missing')

const v0 = version()
const complete = { ...fullEvent(), poster: { id: posterId, alt: T('Poster EN', 'Poster ID'), focus: { x: 40, y: 50 } }, gallery: [{ id: docId, alt: T('Doc EN', 'Doc ID') }] }
assert.equal((await hit(admin, 'PUT', `/api/events/${ev}`, { content: complete })).dirty, true)
assert.ok((await hit(admin, 'POST', `/api/events/${ev}/publish`)).published_at)
let r = row('events', ev)
assert.equal(r.state, 'published')
assert.equal(r.dirty, 0)
assert.equal(r.published, r.draft)
assert.notEqual(version(), v0)
const listed = (await hit(admin, 'GET', '/api/events')).items.find((i) => i.id === ev)
assert.equal(listed.poster, posterId)
assert.equal(listed.ever_published, 1)
assert.equal((await hit(admin, 'GET', `/api/events/${ev}`)).draft.poster.focus.x, 40)
check('Publish puts the draft live, clears “ada perubahan” and changes meta.version')

const edited = { ...complete, summary: T('New summary', 'Ringkasan baru') }
assert.equal((await hit(admin, 'PUT', `/api/events/${ev}`, { content: edited })).dirty, true)
r = row('events', ev)
assert.equal(JSON.parse(r.published).summary.id, complete.summary.id)
assert.equal(r.dirty, 1)
assert.equal((await hit(admin, 'PUT', `/api/events/${ev}`, { content: complete })).dirty, false)
check('editing a live event changes only the draft; saving it back to the live version clears “ada perubahan”')

const locked = await admin.request('PUT', `/api/events/${ev}`, { content: { ...complete, slug: 'talk-baru' } })
assert.equal(locked.status, 409)
assert.equal(locked.data.error, 'slug_locked')
const { id: ev2 } = await hit(admin, 'POST', '/api/events', { content: { ...complete, slug: 'workshop-batu' } }, 201)
await hit(admin, 'PUT', `/api/events/${ev2}`, { content: { ...complete, slug: 'workshop-batu-alam' } })
assert.equal(row('events', ev2).slug, 'workshop-batu-alam')
const taken = await admin.request('POST', '/api/events', { content: complete })
assert.equal(taken.status, 409)
assert.equal(taken.data.error, 'taken')
assert.equal((await admin.request('POST', '/api/events', { content: { ...complete, slug: 'Bukan Slug!' } })).status, 400)
assert.equal((await admin.request('POST', '/api/events', { content: { ...complete, slug: 'jam-salah', startsAt: '2026-10-23 13:30' } })).status, 400)
check('the address can change until the first Publish, then it is locked; a taken or malformed address or time is refused')

await hit(admin, 'PUT', `/api/events/${ev}`, { content: edited })
const before = row('events', ev)
const vBefore = version()
env.CONTENT_DB.db.exec("CREATE TRIGGER fail_version BEFORE UPDATE ON meta BEGIN SELECT RAISE(ABORT, 'forced failure'); END")
assert.equal((await admin.request('POST', `/api/events/${ev}/publish`)).status, 500)
env.CONTENT_DB.db.exec('DROP TRIGGER fail_version')
assert.deepEqual(row('events', ev), before)
assert.equal(version(), vBefore)
check('a Publish that fails halfway changes nothing (record and version in one D1 batch)')

await hit(admin, 'POST', `/api/events/${ev}/publish`)
const vLive = version()
assert.equal((await admin.request('POST', `/api/events/${ev2}/takedown`)).status, 400)
assert.equal((await hit(admin, 'POST', `/api/events/${ev}/takedown`)).state, 'taken_down')
r = row('events', ev)
assert.equal(r.state, 'taken_down')
assert.ok(r.published)
assert.notEqual(version(), vLive)
check('Turunkan takes a live event off the website (version changes) and keeps its last published copy')

assert.equal((await admin.request('DELETE', `/api/events/${ev2}`)).status, 400)
const vTrash = version()
await hit(admin, 'POST', `/api/events/${ev2}/trash`)
assert.equal(version(), vTrash) // never live: the website does not change
assert.equal((await admin.request('PUT', `/api/events/${ev2}`, { content: complete })).status, 400)
assert.equal((await admin.request('POST', `/api/events/${ev2}/publish`)).status, 400)
assert.equal((await hit(admin, 'POST', `/api/events/${ev2}/restore`)).state, 'draft')
await hit(admin, 'POST', `/api/events/${ev}/publish`)
const vLive2 = version()
await hit(admin, 'POST', `/api/events/${ev}/trash`)
assert.notEqual(version(), vLive2) // it was live
assert.equal((await hit(admin, 'POST', `/api/events/${ev}/restore`)).state, 'taken_down')
await hit(admin, 'POST', `/api/events/${ev2}/trash`)
await hit(admin, 'DELETE', `/api/events/${ev2}`)
assert.equal(row('events', ev2), undefined)
check('Trash, Pulihkan (Draft if never live, else Diturunkan) and Hapus permanen only from Trash')

await hit(admin, 'PUT', `/api/events/${ev}`, { content: { ...complete, summary: T('Preview EN', 'Pratinjau ID') } })
const pv = await hit(admin, 'POST', `/api/events/${ev}/preview`, { lang: 'en' })
assert.match(pv.path, /^\/en\/events\/talk-material\?preview=[\w-]{43}$/)
const anon = client(env)
const shown = await anon.request('GET', `/api/public/preview/${pv.token}`, undefined, { auth: false })
assert.equal(shown.status, 200)
assert.equal(shown.res.headers.get('x-robots-tag'), 'noindex, nofollow')
assert.equal(shown.data.kind, 'event')
assert.equal(shown.data.content.summary.id, 'Pratinjau ID') // the draft, not the live copy
env.CONTENT_DB.db.prepare('UPDATE previews SET expires_at = ? WHERE token = ?').run('2020-01-01T00:00:00.000Z', pv.token)
const expired = await anon.request('GET', `/api/public/preview/${pv.token}`, undefined, { auth: false })
assert.equal(expired.status, 404)
assert.equal(expired.data.error, 'expired')
assert.match((await hit(admin, 'POST', '/api/pages/careers/preview', {})).path, /^\/id\/careers\?preview=[\w-]{43}$/)
check('Preview: a private link to the draft for one hour, readable without a session, marked noindex')

// --- careers page and roles ---------------------------------------------------------------------------------------
const careersStart = await hit(admin, 'GET', '/api/pages/careers')
assert.equal(careersStart.saved, false)
assert.deepEqual(careersStart.draft, blankCareersPage())
await hit(admin, 'PUT', '/api/pages/careers', { content: blankCareersPage() })
const incomplete = await admin.request('POST', '/api/pages/careers/publish')
assert.equal(incomplete.status, 400)
assert.equal(incomplete.data.error, 'incomplete')
const firstSave = await hit(admin, 'PUT', '/api/pages/careers', { content: careersFull({ hero: heroId, benefit: benefitId }) })
assert.equal(firstSave.draft.departments[0].key, 'sales')
assert.equal(firstSave.draft.values.items[0].competencies[0].key, 'creative-thinking')
const careers = firstSave.draft
check('the careers page starts blank, refuses an incomplete Publish, and its save gives departments and competencies their keys')

const roleDraft = fillTx({ ...blankRole(), slug: 'material-consultant', title: T('Material Consultant'), department: 'sales', competencies: ['creative-thinking'] })
const { id: roleId } = await hit(admin, 'POST', '/api/roles', { content: roleDraft }, 201)
const early = await admin.request('POST', `/api/roles/${roleId}/publish`)
assert.equal(early.status, 400)
assert.deepEqual(early.data.issues.map((i) => i.field), ['department'])
const vCareers = version()
await hit(admin, 'POST', '/api/pages/careers/publish')
assert.notEqual(version(), vCareers)
assert.equal((await hit(admin, 'GET', '/api/pages/careers')).dirty, false)
await hit(admin, 'POST', `/api/roles/${roleId}/publish`)
assert.equal(row('roles', roleId).state, 'published')
assert.equal((await hit(admin, 'GET', '/api/roles')).items[0].department, 'sales')
check('a role goes live only once the careers page that defines its department is live')

const withoutSales = { ...careers, departments: [{ key: '', label: T('Design', 'Desain') }] }
const inUse = await admin.request('PUT', '/api/pages/careers', { content: withoutSales })
assert.equal(inUse.status, 409)
assert.equal(inUse.data.error, 'in_use')
assert.match(inUse.data.message, /Penjualan.*Material Consultant/)
const withoutCompetency = { ...careers, values: { ...careers.values, items: [{ ...careers.values.items[0], competencies: [] }] } }
assert.equal((await admin.request('PUT', '/api/pages/careers', { content: withoutCompetency })).status, 409)
await hit(admin, 'POST', `/api/roles/${roleId}/trash`)
await hit(admin, 'PUT', '/api/pages/careers', { content: withoutSales }) // a role in Trash does not hold it
assert.equal((await hit(admin, 'POST', `/api/roles/${roleId}/restore`)).state, 'taken_down')
await hit(admin, 'POST', `/api/roles/${roleId}/publish`) // still valid against the live careers page
const stale = await admin.request('POST', '/api/pages/careers/publish')
assert.equal(stale.status, 409)
assert.match(stale.data.message, /Material Consultant/)
check('a department or competency a role uses cannot be removed (Trash does not count); publishing the page rechecks live roles')

// --- events page --------------------------------------------------------------------------------------------------
const ep0 = blankEventsPage()
await hit(admin, 'PUT', '/api/pages/events', { content: ep0 })
assert.equal((await admin.request('POST', '/api/pages/events/publish')).status, 400)
const epFull = fillTx({ ...ep0, hero: { ...ep0.hero, photo: { id: eventsHeroId, alt: T(''), focus: { x: 50, y: 62 } } } })
await hit(admin, 'PUT', '/api/pages/events', { content: epFull })
await hit(admin, 'POST', '/api/pages/events/publish')
assert.equal((await admin.request('GET', '/api/pages/home')).status, 404)
check('the events page settings: save, an incomplete Publish refused, Publish')

// --- photos, overview, roles of the accounts ----------------------------------------------------------------------
for (const id of [posterId, docId, heroId, benefitId, eventsHeroId]) assert.equal((await admin.request('DELETE', `/api/media/${id}`)).status, 409, id)
const usedIn = (await hit(admin, 'GET', '/api/media')).items.find((m) => m.id === heroId).usedIn
assert.deepEqual(usedIn, [{ title: 'Halaman Careers', group: 'Careers', kind: 'page' }])
await hit(admin, 'DELETE', `/api/media/${spareId}`)
check('photos used by an event, its gallery and both page settings cannot be deleted; an unused one can')

await hit(admin, 'PUT', `/api/roles/${roleId}`, { content: { ...roleDraft, summary: T('Changed', 'Diubah') } })
const s = await hit(admin, 'GET', '/api/storage')
assert.equal(s.events.taken_down, 1)
assert.equal(s.roles.published, 1)
assert.equal(s.roles.changed, 1)
assert.deepEqual(s.pages, [
  { key: 'careers', saved: true, live: true, dirty: true },
  { key: 'events', saved: true, live: true, dirty: false },
])
check('the overview counts each state, live records with unpublished changes, and the two pages')

const { id: edEvent } = await hit(ed, 'POST', '/api/events', { content: { ...complete, slug: 'tur-editor' } }, 201)
await hit(ed, 'POST', `/api/events/${edEvent}/publish`)
await hit(ed, 'PUT', '/api/pages/events', { content: epFull })
await hit(ed, 'POST', `/api/events/${edEvent}/trash`)
await hit(ed, 'DELETE', `/api/events/${edEvent}`)
assert.equal(row('events', edEvent), undefined)
assert.equal((await ed.request('GET', '/api/users')).status, 403)
check('an Editor manages all content but not the accounts')

// --- review fixes ---------------------------------------------------------------------------------------------------
const bad = async (path, content, pattern = /./) => {
  const r = await admin.request('POST', path, { content })
  assert.equal(r.status, 400, JSON.stringify(r.data))
  assert.match(r.data.message, pattern)
}
const okEvent = (slug, extra = {}) => ({ ...complete, slug, ...extra })
for (const startsAt of ['2026-13-45T10:00:00+07:00', '2026-02-30T10:00:00+07:00', '2026-10-23T25:00:00+07:00', '2026-10-23T10:99:00+07:00', '2026-13-45T99:99:00+07:00'])
  await bad('/api/events', okEvent('tanggal-salah', { startsAt }), /tidak valid/)
await bad('/api/events', okEvent('tanggal-salah', { endsAt: '2026-04-31T10:00:00+07:00' }), /tidak valid/)
const sessionOf = (startsAt, endsAt) => ({ name: 'Sesi', startsAt, endsAt, format: 'hybrid', speakers: [] })
await bad('/api/events', okEvent('tanggal-salah', { sessions: [sessionOf('2026-10-23T10:00:00+07:00', '2026-10-23T24:30:00+07:00')] }), /tidak valid/)
await bad('/api/roles', { ...roleDraft, slug: 'posting-salah', posted: '2026-02-30' }, /tidak valid/)
await bad('/api/roles', { ...roleDraft, slug: 'posting-salah', posted: '2026-13-01' }, /tidak valid/)
const leap = await admin.request('POST', '/api/events', { content: okEvent('kabisat', { startsAt: '2028-02-29T10:00:00+07:00', endsAt: '' }) })
assert.equal(leap.status, 201)
await hit(admin, 'POST', '/api/roles', { content: { ...roleDraft, slug: 'posting-benar', posted: '2026-12-15' } }, 201)
check('impossible dates (month 13, February 30, hour 25, minute 99) are refused on events, sessions and roles; real ones, leap day included, pass')

await bad('/api/events', okEvent('pembicara-kosong', { speakers: [''] }), /kosong/)
await bad('/api/events', okEvent('pembicara-kosong', { sessions: [{ ...sessionOf('2026-10-23T10:00:00+07:00', '2026-10-23T11:00:00+07:00'), speakers: ['Rina', '  '] }] }), /kosong/)
check('a blank speaker name inside a list is refused (the editor drops blank lines itself)')

const gone = 'gone-abc123'
const { id: evGone } = await hit(admin, 'POST', '/api/events', { content: okEvent('foto-hilang', { poster: { id: gone, alt: T('P', 'P'), focus: CENTER } }) }, 201)
const vGone = version()
const goneRes = await admin.request('POST', `/api/events/${evGone}/publish`)
assert.equal(goneRes.status, 400)
assert.equal(goneRes.data.error, 'incomplete')
assert.deepEqual(goneRes.data.issues.map((i) => i.field), ['poster'])
assert.match(goneRes.data.message, /Foto poster sudah dihapus dari Media, pilih lagi/)
assert.equal(row('events', evGone).state, 'draft')
assert.equal(version(), vGone)
await hit(admin, 'PUT', `/api/events/${evGone}`, { content: okEvent('foto-hilang', { gallery: [{ id: gone, alt: T('G', 'G') }] }) })
assert.deepEqual((await admin.request('POST', `/api/events/${evGone}/publish`)).data.issues.map((i) => i.field), ['gallery.0'])
await hit(admin, 'PUT', `/api/events/${evGone}`, { content: okEvent('foto-hilang') })
await hit(admin, 'POST', `/api/events/${evGone}/publish`)
await hit(admin, 'PUT', '/api/pages/events', { content: { ...epFull, hero: { ...epFull.hero, photo: { id: gone, alt: T('H', 'H'), focus: CENTER } } } })
const pageGone = await admin.request('POST', '/api/pages/events/publish')
assert.equal(pageGone.status, 400)
assert.equal(pageGone.data.error, 'incomplete')
assert.deepEqual(pageGone.data.issues.map((i) => i.field), ['hero.photo'])
await hit(admin, 'PUT', '/api/pages/events', { content: epFull })
await hit(admin, 'POST', '/api/pages/events/publish')
check('Publish refuses a record or page whose photo is no longer in Media (poster, gallery, page hero); a valid one still goes live')

// a Publish writes exactly the draft it checked, even when a save lands between the check and the write
const slipIn = (table, match, competitor) => {
  const prepare = env.CONTENT_DB.prepare.bind(env.CONTENT_DB)
  env.CONTENT_DB.prepare = (sql) => {
    const st = prepare(sql)
    if (!match.test(sql)) return st
    return { bind: (...v) => { const b = st.bind(...v); return { ...b, run: async () => { env.CONTENT_DB.prepare = prepare; await competitor(); return b.run() } } } }
  }
}
const { id: evRace } = await hit(admin, 'POST', '/api/events', { content: okEvent('balapan') }, 201)
const newer = okEvent('balapan', { summary: T('Saved meanwhile', 'Disimpan sementara') })
slipIn('events', /^UPDATE events SET state = 'published'/, () => hit(admin, 'PUT', `/api/events/${evRace}`, { content: newer }))
await hit(admin, 'POST', `/api/events/${evRace}/publish`)
r = row('events', evRace)
assert.deepEqual(JSON.parse(r.published), okEvent('balapan'))
assert.deepEqual(JSON.parse(r.draft), newer)
assert.equal(r.dirty, 1)
assert.equal(r.state, 'published')
check('a save between the checks and the write of Publish stays a draft: the published copy is what was checked, and “ada perubahan” stays on')

const { id: evTrash } = await hit(admin, 'POST', '/api/events', { content: okEvent('balapan-trash') }, 201)
slipIn('events', /^UPDATE events SET state = 'published'/, () => env.CONTENT_DB.db.prepare("UPDATE events SET state = 'trashed', trashed_at = 'x' WHERE id = ?").run(evTrash))
const lost = await admin.request('POST', `/api/events/${evTrash}/publish`)
assert.equal(lost.status, 409)
assert.equal(lost.data.error, 'changed')
assert.match(lost.data.message, /Data berubah di tempat lain/)
r = row('events', evTrash)
assert.equal(r.state, 'trashed')
assert.equal(r.published, null)
check('a Trash that lands before the write of Publish wins: 409, the record stays in Trash and nothing is published')

// the same guard on Turunkan, Trash and Hapus permanen
const { id: evTd } = await hit(admin, 'POST', '/api/events', { content: okEvent('balapan-turun') }, 201)
await hit(admin, 'POST', `/api/events/${evTd}/publish`)
slipIn('events', /^UPDATE events SET state = 'taken_down'/, () => env.CONTENT_DB.db.prepare("UPDATE events SET state = 'trashed' WHERE id = ?").run(evTd))
assert.equal((await admin.request('POST', `/api/events/${evTd}/takedown`)).status, 409)
assert.equal(row('events', evTd).state, 'trashed')
const { id: evTr } = await hit(admin, 'POST', '/api/events', { content: okEvent('balapan-sampah') }, 201)
slipIn('events', /^UPDATE events SET state = 'trashed'/, () => env.CONTENT_DB.db.prepare("UPDATE events SET state = 'published' WHERE id = ?").run(evTr))
assert.equal((await admin.request('POST', `/api/events/${evTr}/trash`)).data.error, 'changed')
assert.equal(row('events', evTr).state, 'published')
const { id: evDel } = await hit(admin, 'POST', '/api/events', { content: okEvent('balapan-hapus') }, 201)
await hit(admin, 'POST', `/api/events/${evDel}/trash`)
slipIn('events', /^DELETE FROM events/, () => env.CONTENT_DB.db.prepare("UPDATE events SET state = 'draft', trashed_at = NULL WHERE id = ?").run(evDel))
assert.equal((await admin.request('DELETE', `/api/events/${evDel}`)).status, 409)
assert.ok(row('events', evDel))
check('Turunkan, Trash and Hapus permanen also give 409 when the state changed after it was read, and change nothing')

// a page's Publish writes the draft it checked too
await hit(admin, 'PUT', '/api/pages/events', { content: epFull })
const epNewer = { ...epFull, follow: { ...epFull.follow, heading: T('Newer', 'Lebih baru') } }
slipIn('pages', /^UPDATE pages SET published/, () => hit(admin, 'PUT', '/api/pages/events', { content: epNewer }))
await hit(admin, 'POST', '/api/pages/events/publish')
const pr = env.CONTENT_DB.db.prepare("SELECT * FROM pages WHERE key = 'events'").get()
assert.deepEqual(JSON.parse(pr.published), epFull)
assert.deepEqual(JSON.parse(pr.draft), epNewer)
assert.equal(pr.dirty, 1)
await hit(admin, 'PUT', '/api/pages/events', { content: epFull })
check('a page save between the checks and the write of Publish stays a draft too')

// empty keys
const unnamed = blankCareersPage()
const keys0 = assignKeys({ ...unnamed, departments: [{ key: '', label: T('') }, { key: '', label: T('???') }, { key: '', label: T('Sales') }], values: { ...unnamed.values, items: [{ letter: 'I', title: T(''), behaviours: T(''), competencies: [{ key: '', name: '', text: T('') }, { key: '', name: '!!!', text: T('') }] }] } })
assert.deepEqual(keys0.departments.map((d) => d.key), ['dept-1', 'dept-2', 'sales'])
assert.deepEqual(keys0.values.items[0].competencies.map((k) => k.key), ['comp-1', 'comp-2'])
assert.deepEqual(assignKeys(keys0), keys0)
assert.ok(fields(careersPageIssues({ ...careersFull(), departments: [{ key: '', label: T('Sales') }] })).includes('departments.0.key'))
assert.ok(fields(careersPageIssues({ ...careersFull(), values: { ...careersFull().values, items: [{ ...careersFull().values.items[0], competencies: [{ key: '', name: 'X', text: T('') }] }] } })).includes('values.items.0.competencies.0.key'))
assert.deepEqual(careersPageIssues(keys0).filter((i) => /\.key$/.test(i.field)), [])
check('a department or competency whose name has no letters still gets a unique dept-n / comp-n key, and the careers checklist needs every key')

// more lifecycle
const { id: evRe } = await hit(admin, 'POST', '/api/events', { content: okEvent('terbit-ulang') }, 201)
await hit(admin, 'POST', `/api/events/${evRe}/publish`)
await hit(admin, 'POST', `/api/events/${evRe}/takedown`)
const vDown = version()
await hit(admin, 'POST', `/api/events/${evRe}/publish`)
assert.equal(row('events', evRe).state, 'published')
assert.equal(row('events', evRe).dirty, 0)
assert.notEqual(version(), vDown)
check('a taken-down record can be published again: back to live and the version changes')

await hit(admin, 'POST', `/api/events/${evRe}/trash`)
await hit(admin, 'POST', `/api/events/${evRe}/restore`)
const relock = await admin.request('PUT', `/api/events/${evRe}`, { content: okEvent('alamat-baru') })
assert.equal(relock.status, 409)
assert.equal(relock.data.error, 'slug_locked')
check('the address stays locked after Trash and Pulihkan')

for (const path of [`/api/events/${evRe}/publish`, `/api/events/${evRe}/preview`]) assert.equal((await admin.request('POST', path, undefined, { auth: false })).status, 401, path)
check('Publish and Preview need a session')


console.log(`\n${checks.length} checks passed`)
