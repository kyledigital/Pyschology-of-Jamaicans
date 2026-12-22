-- Reuse Learn Jamaica's existing server-only gateway. No service-role key.
-- The public invoker delegates to a locked function in a non-exposed schema.
begin;
create schema if not exists yard_legends;
revoke all on schema yard_legends from public, anon, authenticated;
create table if not exists yard_legends.scores (
 id bigint generated always as identity primary key,
 board text not null, period text not null, player text not null,
 tag text not null check (char_length(tag) between 3 and 32),
 merit integer not null, unique (board,period,player)
);
create index if not exists legends_rank on yard_legends.scores(board,period,merit desc,id);
create table if not exists yard_legends.tickets (
 nonce text primary key, bucket text not null, posted timestamptz not null default now()
);
create index if not exists legends_limit on yard_legends.tickets(bucket,posted);
create index if not exists legends_clean on yard_legends.tickets(posted);
alter table yard_legends.scores enable row level security;
alter table yard_legends.tickets enable row level security;
revoke all on all tables in schema yard_legends from public,anon,authenticated;
-- Browser sessions cannot read or change rows, even if a future grant is added.
do $locked$
begin
 if not exists(select from pg_policies where schemaname='yard_legends' and tablename='scores' and policyname='block_web_roles') then
  create policy block_web_roles on yard_legends.scores as restrictive for all to anon,authenticated using(false) with check(false);
 end if;
 if not exists(select from pg_policies where schemaname='yard_legends' and tablename='tickets' and policyname='block_web_roles') then
  create policy block_web_roles on yard_legends.tickets as restrictive for all to anon,authenticated using(false) with check(false);
 end if;
end $locked$;
create or replace function yard_legends.score_request(
 p_action text,p_board text,p_player text,p_tag text,p_merit int,p_nonce text,p_bucket text
) returns jsonb language plpgsql security definer set search_path=pg_catalog, yard_legends, pg_temp as $$
declare
 presented text := coalesce(nullif(current_setting('request.headers',true),'')::jsonb->>'x-proverb-key','');
 wk text := to_char(date_trunc('week',now() at time zone 'America/Jamaica'),'YYYY-MM-DD');
 scope text;
 result jsonb := jsonb_build_object('week',wk);
 leaders jsonb;
 own jsonb;
 player_count bigint;
 changed int; prior int;
begin
 if length(presented)<>64 or not exists(
  select 1 from proverb_private.gateway where only_key and secret_sha256=sha256(convert_to(presented,'UTF8'))
 ) then raise insufficient_privilege using message='Arcade gateway required'; end if;
 if p_action is null or p_action not in ('post','board','remove') or p_board is null then raise exception 'Bad action'; end if;
 if p_action <> 'board' then
  if p_player is null then raise exception 'Missing player'; end if;
  if p_action='post' then
   perform pg_advisory_xact_lock(91,hashtext(p_bucket));
   if (select count(*) from tickets where bucket=p_bucket and posted>now()-interval '1 minute')>=24 then
    return '{"error":"slow"}';
   end if;
   delete from tickets where posted < now()-interval '3 hours';
   insert into tickets(nonce,bucket) values(p_nonce,p_bucket) on conflict do nothing;
   if not found then return '{"error":"used"}'; end if;
  end if;
  perform pg_advisory_xact_lock(92,hashtext(p_board));
  if p_action='remove' then
   delete from crowns where board=p_board and 'pass:'||owner=p_player;
   delete from scores where board=p_board and player=p_player;
  else
   delete from scores where board=p_board and period not in (wk,'all');
   foreach scope in array array[wk,'all'] loop
    select merit into prior from scores where board=p_board and period=scope and player=p_player;
    -- Earlier equal records retain their place, including on replays.
    insert into scores(board,period,player,tag,merit) values(p_board,scope,p_player,p_tag,p_merit)
    on conflict(board,period,player) do update
      set id=default,merit=excluded.merit,tag=excluded.tag
      where scores.merit<excluded.merit;
    get diagnostics changed=row_count;
    if changed=1 and scope='all' then
     -- Negative merits already encode lower-is-better races. A tie never passes.
     delete from crowns where board=p_board and 'pass:'||owner=p_player;
     insert into crowns(owner,board,held,beaten)
      select p.id,s.board,s.merit,p_merit from scores s
      join players p on s.player='pass:'||p.id
      where p.alerts and s.board=p_board and s.period='all' and s.merit<p_merit
       and (prior is null or prior<=s.merit)
     on conflict(owner,board) do update set held=excluded.held,beaten=excluded.beaten,
       happened=now(),unread=true,event_id=gen_random_uuid();
    end if;
    result:=result||jsonb_build_object(case when scope='all' then 'newAll' else 'newWeek' end,changed=1);
   end loop;
  end if;
 end if;
 foreach scope in array array[wk,'all'] loop
  select coalesce(jsonb_agg(jsonb_build_object('name',tag,'value',abs(merit),'you',coalesce(player=p_player,false)) order by merit desc,id),'[]'::jsonb)
  into leaders from (select * from scores where board=p_board and period=scope order by merit desc,id limit 100) t;
  select count(*) into player_count from scores where board=p_board and period=scope;
  -- Also rank people below the public cutoff. Only return the nearest score, never a private player ID.
  select jsonb_build_object('name',s.tag,'value',abs(s.merit),
    'rank',1+(select count(*) from scores t where t.board=p_board and t.period=scope
      and (t.merit>s.merit or (t.merit=s.merit and t.id<s.id))),
    'ahead',(select abs(t.merit) from scores t where t.board=p_board and t.period=scope
      and (t.merit>s.merit or (t.merit=s.merit and t.id<s.id)) order by t.merit,t.id desc limit 1))
  into own from scores s where s.board=p_board and s.period=scope and s.player=p_player;
  result:=result||jsonb_build_object(case when scope='all' then 'all' else 'weekly' end,
    jsonb_build_object('entries',leaders,'total',player_count,'own',own));
 end loop;
 return result;
end $$;
revoke all on function yard_legends.score_request(text,text,text,text,int,text,text) from public,anon,authenticated;
grant usage on schema yard_legends to anon;
grant execute on function yard_legends.score_request(text,text,text,text,int,text,text) to anon;
create or replace function public.yard_legends_v1(
 p_action text,p_board text,p_player text,p_tag text,p_merit int,p_nonce text,p_bucket text
) returns jsonb language sql security invoker set search_path=pg_catalog, pg_temp as $$
 select yard_legends.score_request(p_action,p_board,p_player,p_tag,p_merit,p_nonce,p_bucket);
$$;
revoke all on function public.yard_legends_v1(text,text,text,text,int,text,text) from public,anon,authenticated,service_role;
grant execute on function public.yard_legends_v1(text,text,text,text,int,text,text) to anon;
-- Arcade Pass. Only the game server can call these operations through the existing gateway.
create table if not exists yard_legends.players(
 id uuid primary key default gen_random_uuid(), name text not null, pass_hash text unique not null
);
create table if not exists yard_legends.sessions(
 digest text primary key, owner uuid not null references yard_legends.players on delete cascade,
 expires timestamptz not null default now()+interval '30 days'
);
create index if not exists pass_owner on yard_legends.sessions(owner);
create index if not exists pass_expiry on yard_legends.sessions(expires);
create table if not exists yard_legends.bests(
 owner uuid not null references yard_legends.players on delete cascade,
 board text not null, merit int not null, rounds int not null default 1, improved boolean default false,
 primary key(owner,board)
);
alter table yard_legends.players add column if not exists alerts boolean not null default false;
alter table yard_legends.sessions add column if not exists subscription jsonb;
create unique index if not exists one_push_owner on yard_legends.sessions ((subscription->>'endpoint')) where subscription is not null;
create table if not exists yard_legends.crowns(
 owner uuid references yard_legends.players on delete cascade,board text,
 held int not null,beaten int not null,happened timestamptz not null default now(),
 event_id uuid not null default gen_random_uuid(),unread boolean not null default true,
 sent timestamptz,primary key(owner,board)
);
alter table yard_legends.crowns enable row level security;
revoke all on yard_legends.crowns from public,anon,authenticated,service_role;
create index if not exists scores_by_player on yard_legends.scores(player,period);
alter table yard_legends.players enable row level security;
alter table yard_legends.sessions enable row level security;
alter table yard_legends.bests enable row level security;
revoke all on yard_legends.players,yard_legends.sessions,yard_legends.bests from public,anon,authenticated,service_role;
do $locked$
declare obj text;
begin
 foreach obj in array array['players','sessions','bests','crowns'] loop
  if not exists(select from pg_policies where schemaname='yard_legends' and tablename=obj and policyname='block_web_roles') then
   execute format('create policy block_web_roles on yard_legends.%I as restrictive for all to anon,authenticated using(false) with check(false)',obj);
  end if;
 end loop;
end $locked$;
create or replace function yard_legends.pass_request(payload jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,yard_legends,pg_temp as $$
declare
 presented text := coalesce(nullif(current_setting('request.headers',true),'')::jsonb->>'x-proverb-key','');
 op text:=payload->>'action'; sid text:=payload->>'session'; uid uuid;
 player_key text; nickname text; game_key text:=payload->>'board';
 stamp text:=payload->>'bucket'; points int:=(payload->>'merit')::int;
 wk text:=to_char(date_trunc('week',now() at time zone 'America/Jamaica'),'YYYY-MM-DD');
 data jsonb; item record; src record; old record; n integer:=0;
begin
 if length(presented)<>64 or not exists(select from proverb_private.gateway where only_key and secret_sha256=sha256(convert_to(presented,'UTF8')))
 then raise insufficient_privilege using message='Arcade gateway required'; end if;
 -- Internal dispatcher only. These operations are never accepted by the public API.
 if op='dispatch' then
  with due as (
   select event_id from crowns c where unread and happened>now()-interval '1 hour'
    and (sent is null or (sent<happened and sent<now()-interval '15 minutes'))
    and exists(select from sessions where owner=c.owner and subscription is not null and expires>now())
    order by happened limit 10 for update skip locked
  ), claimed as (
   update crowns set sent=now() where event_id in (select event_id from due) returning *
  )
  select coalesce(jsonb_agg(jsonb_build_object('board',c.board,'subscription',s.subscription)),'[]')
   into data from claimed c join sessions s on c.owner=s.owner where s.expires>now() and s.subscription is not null;
  return data;
 elsif op='gone' then
  update sessions set subscription=null where subscription=payload->'subscription';
  return '{}';
 end if;
 if op in ('create','login','save') then
  perform pg_advisory_xact_lock(91,hashtext(stamp));
  if (select count(*) from tickets where bucket=stamp and posted>now()-interval '1 minute')>=20 then return '{"error":"slow"}'; end if;
  delete from tickets where posted<now()-interval '3 hours';
  insert into tickets(nonce,bucket) values(payload->>'nonce',stamp) on conflict do nothing;
  if not found then return '{"error":"used"}'; end if;
 end if;
 if op in ('create','login') then
  delete from sessions where expires<now();
  if op='create' then
   insert into players(name,pass_hash) values(payload->>'name',payload->>'hash') returning id into uid;
  else
   select id into uid from players where pass_hash=payload->>'hash' for update;
   if not found then return '{"error":"code"}'; end if;
  end if;
  insert into sessions(digest,owner) values(sid,uid);
  return '{"ok":true}';
 end if;
 if op='logout' then delete from sessions where digest=sid;return '{"ok":true}';end if;
 select p.id,p.name into uid,nickname from players p join sessions s on p.id=s.owner
 where s.digest=sid and s.expires>now() for update of p,s;
 if not found then return '{"error":"expired"}';end if;
 player_key:='pass:'||uid;
 if op='testPush' then
  if exists(select from tickets where bucket='test:'||sid and posted>now()-interval '1 minute') then return '{"error":"slow"}';end if;
  insert into tickets(nonce,bucket) values(gen_random_uuid()::text,'test:'||sid);
  return (select jsonb_build_object('subscription',subscription) from sessions where digest=sid);
 elsif op='alerts' then
  update players set alerts=(payload->>'enabled')::boolean where id=uid;
  if not (payload->>'enabled')::boolean then
   update sessions set subscription=null where owner=uid;
   delete from crowns where owner=uid;
  end if;
  return '{"ok":true}';
 elsif op='subscribe' then
  if not (select alerts from players where id=uid) then return '{"error":"disabled"}';end if;
  if (select count(*) from sessions where owner=uid and subscription is not null and digest<>sid and expires>now())>=5 then return '{"error":"slow"}';end if;
  if exists(select from sessions where digest<>sid and expires>now() and owner<>uid and subscription->>'endpoint'=payload->'subscription'->>'endpoint') then return '{"error":"inuse"}';end if;
  update sessions set subscription=null where subscription->>'endpoint'=payload->'subscription'->>'endpoint';
  update sessions set subscription=payload->'subscription' where digest=sid;
  return '{"ok":true}';
 elsif op='unsubscribe' then
  update sessions set subscription=null where digest=sid;
  return '{"ok":true}';
 elsif op='read' then
  update crowns set unread=false where owner=uid and event_id::text in (select jsonb_array_elements_text(payload->'events'));
  return '{"ok":true}';
 elsif op='count' then
  return jsonb_build_object('count',(select count(*) from crowns where owner=uid and unread));
 elsif op='rotate' then
  update players set pass_hash=payload->>'hash' where id=uid;
  delete from sessions where owner=uid and digest<>sid;
  return '{"ok":true}';
 elsif op='delete' then
  delete from scores where player=player_key;
  delete from players where id=uid;
  return '{"ok":true}';
 elsif op='save' then
  -- Public post and automatic private save may arrive in either order.
  if exists(select from tickets where nonce=substr(payload->>'nonce',6)) then return '{"saved":true}';end if;
  insert into bests(owner,board,merit) values(uid,game_key,points)
   on conflict(owner,board) do update set rounds=bests.rounds+1,improved=bests.improved or excluded.merit>bests.merit,
   merit=greatest(bests.merit,excluded.merit);
  return jsonb_build_object('saved',true);
 elsif op in ('post','board','remove') then
  data:=yard_legends.score_request(op,game_key,player_key,payload->>'tag',points,payload->>'nonce',stamp);
  if op='post' and not (data?'error') and not exists(select from tickets where nonce='save:'||(payload->>'nonce')) then
   insert into bests(owner,board,merit) values(uid,game_key,points)
   on conflict(owner,board) do update set rounds=bests.rounds+1,improved=bests.improved or excluded.merit>bests.merit,
     merit=greatest(bests.merit,excluded.merit);
  end if;
  return data||jsonb_build_object('nickname',nickname);
 elsif op='import' then
  for item in select * from jsonb_each_text(payload->'guests') order by key loop
   perform pg_advisory_xact_lock(92,hashtext(item.key));
   for src in select * from scores where board=item.key and player=item.value and period in ('all',wk) for update loop
    select * into old from scores where board=src.board and period=src.period and player=player_key;
    if old.id is null or old.merit<src.merit or (old.merit=src.merit and old.id>src.id) then
     delete from scores where id=old.id;
     update scores set player=player_key where id=src.id;
    else
     delete from scores where id=src.id;
    end if;
    if src.period='all' then
     n:=n+1;
     insert into bests(owner,board,merit) values(uid,src.board,src.merit)
       on conflict(owner,board) do update set merit=greatest(bests.merit,excluded.merit);
    end if;
   end loop;
  end loop;
  return jsonb_build_object('imported',n);
 elsif op='profile' then
  select coalesce(jsonb_agg(jsonb_build_object('key',b.board,'best',abs(b.merit),'rounds',b.rounds,'improved',b.improved,
   'ranks',(select jsonb_object_agg(case when s.period='all' then 'all' else 'weekly' end,
    jsonb_build_object('value',abs(s.merit),'rank',1+(select count(*) from scores t where t.board=s.board and t.period=s.period
     and (t.merit>s.merit or (t.merit=s.merit and t.id<s.id)))))
    from scores s where s.player=player_key and s.board=b.board and s.period in ('all',wk))) order by b.board),'[]')
   into data from bests b where b.owner=uid;
  return jsonb_build_object('name',nickname,'records',data,
   'alerts',(select alerts from players where id=uid),
   'subscribed',(select subscription is not null from sessions where digest=sid),
   'inbox',(select coalesce(jsonb_agg(jsonb_build_object('id',event_id,'key',board,'held',abs(held),'beaten',abs(beaten),'time',happened,'unread',unread) order by happened desc),'[]') from crowns where owner=uid));

 end if;
 raise exception 'Unknown operation';
end $$;
revoke all on function yard_legends.pass_request(jsonb) from public,anon,authenticated,service_role;
grant execute on function yard_legends.pass_request(jsonb) to anon;
create or replace function public.yard_pass_v1(payload jsonb) returns jsonb language sql security invoker
set search_path=pg_catalog,pg_temp as $$ select yard_legends.pass_request(payload); $$;
revoke all on function public.yard_pass_v1(jsonb) from public,anon,authenticated,service_role;
grant execute on function public.yard_pass_v1(jsonb) to anon;
commit;
