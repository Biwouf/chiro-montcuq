-- Une adresse réservée par le propriétaire ne donne un accès qu’une seule fois.
create schema cabinet_private;
revoke all on schema cabinet_private from public, anon, authenticated;
create table cabinet_private.pending_editors (
  email text primary key check (email = lower(trim(email)))
);
revoke all on cabinet_private.pending_editors from public, anon, authenticated;
alter table cabinet_private.pending_editors enable row level security;

create function cabinet_private.enrol_editor() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  delete from cabinet_private.pending_editors where email = lower(new.email);
  if found then
    insert into public.site_editors(user_id) values (new.id) on conflict do nothing;
  end if;
  return new;
end;
$$;
revoke all on function cabinet_private.enrol_editor() from public, anon, authenticated;
create trigger enrol_confirmed_editor after insert or update of email_confirmed_at on auth.users
  for each row when (new.email is not null and new.email_confirmed_at is not null)
  execute function cabinet_private.enrol_editor();
