-- Shared Supabase project. Use an unexposed data schema and invoker API.
-- New installation only. User mapping and backups are provisioned privately.
create schema maxfit;
revoke all on schema maxfit from public,anon,authenticated;
grant usage on schema maxfit to authenticated;
create table maxfit.account_links(
 user_id uuid primary key references auth.users(id) on delete cascade,
 original_id uuid not null unique
);
alter table maxfit.account_links enable row level security;
revoke all on maxfit.account_links from public, anon, authenticated;
grant select on maxfit.account_links to authenticated;
create policy owner_read on maxfit.account_links for select to authenticated
 using ((select auth.uid())=user_id);
create sequence maxfit.change_seq;
revoke all on sequence maxfit.change_seq from public,anon,authenticated;
grant usage on sequence maxfit.change_seq to authenticated;
create table maxfit.maxfit_rows(
 user_id uuid not null default auth.uid() references maxfit.account_links(user_id) on delete cascade,
 tbl text not null check(tbl in ('profile','locations','sessions','sets','weights','equipment','plans')),
 id text not null, data jsonb not null,
 updated_at bigint not null check(updated_at>=0),
 server_updated_at timestamptz not null default clock_timestamp(),
 seq bigint not null default nextval('maxfit.change_seq'),
 primary key(user_id,tbl,id),
 constraint valid_payload check(jsonb_typeof(data)='object' and (data->>'id') is not distinct from id and (data->>'updatedAt')::bigint is not distinct from updated_at)
);
create unique index maxfit_pull_cursor on maxfit.maxfit_rows(user_id,seq);
create index maxfit_recent on maxfit.maxfit_rows(user_id,server_updated_at);
alter table maxfit.maxfit_rows enable row level security;
revoke all on maxfit.maxfit_rows from public,anon,authenticated;
grant select,insert(user_id,tbl,id,data,updated_at),update(data,updated_at) on maxfit.maxfit_rows to authenticated;
create policy own_read on maxfit.maxfit_rows for select to authenticated using(user_id=(select auth.uid()));
create policy own_insert on maxfit.maxfit_rows for insert to authenticated
 with check(user_id=(select auth.uid()) and exists(select 1 from maxfit.account_links l where l.user_id=(select auth.uid())));
create policy own_update on maxfit.maxfit_rows for update to authenticated
 using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create function maxfit.touch_revision() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 new.seq:=nextval('maxfit.change_seq');
 new.server_updated_at:=clock_timestamp();
 return new;
end;
$$;
revoke all on function maxfit.touch_revision() from public,anon,authenticated;
create trigger touch_revision before update on maxfit.maxfit_rows for each row execute function maxfit.touch_revision();
create view public.maxfit_rows with (security_invoker=true) as
 select tbl,id,data,seq,server_updated_at from maxfit.maxfit_rows;
revoke all on public.maxfit_rows from public,anon,authenticated;
grant select on public.maxfit_rows to authenticated;
create function public.maxfit_owner_link() returns table(user_id uuid, original_id uuid)
 language sql stable security invoker set search_path='' as $$
 select a.user_id,a.original_id from maxfit.account_links a where a.user_id=(select auth.uid());
$$;
revoke all on function public.maxfit_owner_link() from public,anon,authenticated;
grant execute on function public.maxfit_owner_link() to authenticated;
create function public.maxfit_push(rows jsonb) returns integer language plpgsql security invoker set search_path='' as $$
declare
 uid uuid:=auth.uid();
 affected integer;
begin
 if uid is null or not exists(select 1 from maxfit.account_links l where l.user_id=uid)
 then raise exception 'No linked MaxFit account' using errcode='42501'; end if;
 if jsonb_typeof(rows) is distinct from 'array' or jsonb_array_length(rows)>500
 then raise exception 'Invalid sync batch'; end if;
 insert into maxfit.maxfit_rows as current_row(user_id,tbl,id,data,updated_at)
 select uid,r->>'tbl',r->>'id',r->'data',(r->>'updated_at')::bigint from jsonb_array_elements(rows) as r
 on conflict(user_id,tbl,id) do update set data=excluded.data,updated_at=excluded.updated_at
 where current_row.updated_at<excluded.updated_at;
 get diagnostics affected=row_count;
 return affected;
end;
$$;
revoke all on function public.maxfit_push(jsonb) from public,anon,authenticated;
grant execute on function public.maxfit_push(jsonb) to authenticated;
notify pgrst, 'reload schema';

-- Allow an APK to determine the login method without giving out any account data.
create function public.maxfit_cloud_mode() returns text
language sql stable security invoker set search_path='' as $$ select 'linked-v1'::text $$;
revoke all on function public.maxfit_cloud_mode() from public;
grant execute on function public.maxfit_cloud_mode() to anon,authenticated;
notify pgrst, 'reload schema';
