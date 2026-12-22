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
 changed int;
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
   delete from scores where board=p_board and player=p_player;
  else
   delete from scores where board=p_board and period not in (wk,'all');
   foreach scope in array array[wk,'all'] loop
    -- Earlier equal records retain their place, including on replays.
    insert into scores(board,period,player,tag,merit) values(p_board,scope,p_player,p_tag,p_merit)
    on conflict(board,period,player) do update
      set id=default,merit=excluded.merit,tag=excluded.tag
      where scores.merit<excluded.merit;
    get diagnostics changed=row_count;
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
commit;
