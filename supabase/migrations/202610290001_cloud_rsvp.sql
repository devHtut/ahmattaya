begin;
create table public.card_rsvps (
  id uuid primary key default gen_random_uuid(),
  publication_id uuid not null references public.published_cards(id) on delete cascade,
  response_token uuid not null,
  guest_name text not null check(char_length(guest_name) between 1 and 120),
  attending boolean not null,
  guest_count integer not null check(guest_count between 0 and 20),
  phone text not null default '' check(char_length(phone)<=60),
  notes text not null default '' check(char_length(notes)<=300),
  created_at timestamptz not null default clock_timestamp(),
  unique(publication_id,response_token)
);
alter table public.card_rsvps enable row level security;
revoke all on public.card_rsvps from public,anon,authenticated;

create function public.submit_card_rsvp(p_publication_id uuid,p_token uuid,
  p_guest_name text,p_attending boolean,p_guest_count integer,p_phone text default '',p_notes text default '')
returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.published_cards; r public.card_rsvps;
begin
  if p_token is null or p_guest_name is null or char_length(btrim(p_guest_name)) not between 1 and 120
    or p_attending is null or p_guest_count is null or p_guest_count not between 0 and 20
    or char_length(coalesce(p_phone,''))>60 or char_length(coalesce(p_notes,''))>300
    then raise exception 'Invalid RSVP' using errcode='22023'; end if;
  select * into p from public.published_cards where id=p_publication_id for update;
  if not found or not p.active or p.card->>'occasion' is distinct from 'wedding-invitation'
    or coalesce(p.card#>>'{event,wedding,rsvpEnabled}','false')<>'true'
    then raise exception 'RSVP unavailable' using errcode='42501'; end if;
  if not exists(select 1 from public.card_rsvps where publication_id=p.id and response_token=p_token)
    and (select count(*) from public.card_rsvps where publication_id=p.id)>=10000
    then raise exception 'RSVP limit reached' using errcode='54000'; end if;
  insert into public.card_rsvps(publication_id,response_token,guest_name,attending,guest_count,phone,notes)
    values(p.id,p_token,btrim(p_guest_name),p_attending,
      case when p_attending then greatest(1,p_guest_count) else 0 end,
      btrim(coalesce(p_phone,'')),btrim(coalesce(p_notes,'')))
    on conflict(publication_id,response_token) do update set
      guest_name=excluded.guest_name,attending=excluded.attending,guest_count=excluded.guest_count,
      phone=excluded.phone,notes=excluded.notes
    returning * into r;
  return jsonb_build_object('id',r.id,'cardId',r.publication_id,'guestName',r.guest_name,
    'attending',r.attending,'guestCount',r.guest_count,'phone',r.phone,'notes',r.notes,'createdAt',r.created_at);
end;
$$;
create function public.list_my_card_rsvps(p_project_id text)
returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'cardId',p.id,'guestName',r.guest_name,
    'attending',r.attending,'guestCount',r.guest_count,'phone',r.phone,'notes',r.notes,
    'createdAt',r.created_at) order by r.created_at desc),'[]'::jsonb)
  from public.card_rsvps r join public.published_cards p on p.id=r.publication_id
  where p.owner_id=auth.uid() and p.project_id=p_project_id;
$$;
create function public.delete_my_card_rsvps(p_project_id text,p_response_id uuid default null)
returns void language sql security definer set search_path='' as $$
  delete from public.card_rsvps r using public.published_cards p
  where r.publication_id=p.id and p.owner_id=auth.uid() and p.project_id=p_project_id
    and (p_response_id is null or r.id=p_response_id);
$$;
revoke all on function public.submit_card_rsvp(uuid,uuid,text,boolean,integer,text,text),
  public.list_my_card_rsvps(text),public.delete_my_card_rsvps(text,uuid) from public,anon,authenticated;
grant execute on function public.submit_card_rsvp(uuid,uuid,text,boolean,integer,text,text) to anon,authenticated;
grant execute on function public.list_my_card_rsvps(text),public.delete_my_card_rsvps(text,uuid) to authenticated;
notify pgrst,'reload schema';
commit;
