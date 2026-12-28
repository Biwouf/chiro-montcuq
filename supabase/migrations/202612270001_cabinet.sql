-- Les identifiants des éditeurs sont accordés depuis le tableau de bord uniquement.
create table public.site_editors (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table public.site_content (
  id integer primary key check (id=1),
  version integer not null default 0,
  draft jsonb, published jsonb, previous jsonb,
  published_at timestamptz
);
insert into public.site_content(id) values (1);
alter table public.site_editors enable row level security;
alter table public.site_content enable row level security;
revoke all on public.site_content, public.site_editors from anon, authenticated;
grant select on public.site_editors, public.site_content to authenticated;
grant update(draft, published, previous, version, published_at) on public.site_content to authenticated;
create policy own_access on public.site_editors for select to authenticated using (user_id=(select auth.uid()));
create policy editor_read on public.site_content for select to authenticated
  using (exists(select from public.site_editors where user_id=(select auth.uid())));
create policy editor_write on public.site_content for update to authenticated
  using (exists(select from public.site_editors where user_id=(select auth.uid())))
  with check (exists(select from public.site_editors where user_id=(select auth.uid())));

create function public.published_content() returns jsonb language sql stable security definer
  set search_path = '' as $$ select published from public.site_content where id=1 $$;
revoke all on function public.published_content() from public;
grant execute on function public.published_content() to anon, authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('photos','photos',true,3145728,array['image/jpeg','image/webp','image/png']);
create policy upload_photos on storage.objects for insert to authenticated
  with check(bucket_id='photos' and exists(select from public.site_editors where user_id=(select auth.uid())));
create policy list_photos on storage.objects for select to authenticated
  using(bucket_id='photos' and exists(select from public.site_editors where user_id=(select auth.uid())));
