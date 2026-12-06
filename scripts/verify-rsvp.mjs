import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createClient } from '@supabase/supabase-js'
import { createCard } from '../src/shared/templates/templates.ts'
import { publishProject, unpublish } from '../src/shared/cloud/publishing.ts'
import {
  submitCloudRsvp,
  listCloudRsvps,
  deleteCloudRsvps,
} from '../src/shared/rsvp/cloud-rsvp.ts'

const env = Object.fromEntries(
  (await readFile('.env.local', 'utf8'))
    .split('\n')
    .filter((line) => line.includes('=') && !line.startsWith('#'))
    .map((line) => {
      const i = line.indexOf('=')
      return [line.slice(0, i), line.slice(i + 1).trim()]
    }),
)
const makeClient = () =>
  createClient(
    env.VITE_SUPABASE_URL,
    env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY,
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            signal: init?.signal ?? AbortSignal.timeout(30000),
          }),
      },
    },
  )
const owner = makeClient(),
  guest = makeClient(),
  stranger = makeClient()
let publication
try {
  const identity = await owner.auth.signInAnonymously()
  if (identity.error) throw identity.error
  const other = await stranger.auth.signInAnonymously()
  if (other.error) throw other.error
  const card = createCard('wedding-invitation')
  card.photos = []
  card.music.custom = null
  card.event.wedding.rsvpEnabled = true
  const project = {
    id: crypto.randomUUID(),
    name: 'RSVP verification fixture',
    updatedAt: new Date().toISOString(),
    deleted: false,
    card,
  }
  publication = await publishProject(owner, identity.data.user.id, project)
  const token = crypto.randomUUID()
  const response = await submitCloudRsvp(guest, publication.id, token, {
    guestName: 'RSVP verification guest',
    attending: true,
    guestCount: 2,
    notes: 'Automated verification fixture',
  })
  const repeat = await submitCloudRsvp(guest, publication.id, token, {
    guestName: 'RSVP verification guest',
    attending: true,
    guestCount: 3,
  })
  assert.equal(response.id, repeat.id)
  const rows = await listCloudRsvps(owner, project.id)
  assert.equal(rows.length, 1)
  assert.equal(rows[0].guestCount, 3)
  assert.deepEqual(await listCloudRsvps(stranger, project.id), [])
  await assert.rejects(listCloudRsvps(guest, project.id))
  await deleteCloudRsvps(owner, project.id, response.id)
  assert.deepEqual(await listCloudRsvps(owner, project.id), [])
  await unpublish(owner, publication.id)
  await assert.rejects(
    submitCloudRsvp(guest, publication.id, token, {
      guestName: 'Closed fixture',
      attending: false,
      guestCount: 0,
    }),
  )
  console.log(
    'PASS: anonymous guest submit, owner list across clients, idempotent retry, private list, delete and closed-link rejection. Isolated fixture unpublished; no existing user records changed.',
  )
} catch (error) {
  console.error('RSVP live verification failed:', error.code || error.name)
  process.exitCode = 1
} finally {
  if (publication) await unpublish(owner, publication.id).catch(() => {})
}
