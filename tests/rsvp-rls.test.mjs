import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'

test('public RSVP writes reach only the owner; retries update one response and closed cards reject writes', async () => {
  const db = new PGlite()
  const owner = '11111111-1111-4111-8111-111111111111'
  const other = '22222222-2222-4222-8222-222222222222'
  const pub = '33333333-3333-4333-8333-333333333333'
  const token = '44444444-4444-4444-8444-444444444444'
  try {
    await db.exec(`create role anon; create role authenticated; create schema auth;
      create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
      grant usage on schema auth,public to anon,authenticated;
      create table public.published_cards(id uuid primary key,owner_id uuid,project_id text,active boolean,card jsonb);`)
    await db.exec(
      await readFile(
        new URL(
          '../supabase/migrations/202610290001_cloud_rsvp.sql',
          import.meta.url,
        ),
        'utf8',
      ),
    )
    await db.query(
      'insert into public.published_cards values($1,$2,$3,true,$4)',
      [
        pub,
        owner,
        'local-project',
        {
          occasion: 'wedding-invitation',
          event: { wedding: { rsvpEnabled: true } },
        },
      ],
    )
    async function as(role, id = '') {
      await db.exec('reset role')
      await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
        id,
      ])
      await db.exec('set role ' + role)
    }
    const submit = (name = 'Guest', count = 2) =>
      db.query('select public.submit_card_rsvp($1,$2,$3,true,$4,$5,$6) as r', [
        pub,
        token,
        name,
        count,
        '09',
        'Best wishes',
      ])
    const list = async () =>
      (await db.query("select public.list_my_card_rsvps('local-project') as r"))
        .rows[0].r
    await as('anon')
    const first = (await submit()).rows[0].r
    assert.equal(first.cardId, pub)
    await submit('Updated guest', 3)
    await assert.rejects(
      db.query('select * from public.card_rsvps'),
      /permission denied/,
    )
    await assert.rejects(list(), /permission denied/)
    await assert.rejects(submit(' ', 2), /Invalid RSVP/)
    await assert.rejects(submit('Guest', 21), /Invalid RSVP/)
    await as('authenticated', other)
    assert.deepEqual(await list(), [])
    await db.query("select public.delete_my_card_rsvps('local-project',null)")
    await as('authenticated', owner)
    const rows = await list()
    assert.equal(rows.length, 1)
    assert.equal(rows[0].id, first.id)
    assert.equal(rows[0].guestName, 'Updated guest')
    assert.equal(rows[0].guestCount, 3)
    assert.ok(!('response_token' in rows[0]))
    await db.exec('reset role')
    await db.query(
      'update public.published_cards set active=false where id=$1',
      [pub],
    )
    await as('anon')
    await assert.rejects(submit(), /unavailable/)
    await db.exec('reset role')
    await db.query(
      "update public.published_cards set active=true,card=jsonb_set(card,'{event,wedding,rsvpEnabled}','false') where id=$1",
      [pub],
    )
    await as('anon')
    await assert.rejects(submit(), /unavailable/)
    await as('authenticated', owner)
    assert.equal((await list()).length, 1)
    await db.query("select public.delete_my_card_rsvps('local-project',$1)", [
      first.id,
    ])
    assert.deepEqual(await list(), [])
  } finally {
    await db.close()
  }
})
