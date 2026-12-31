-- ============================================================
-- SEHAT SAKU - PROFILE EMAIL SYNC MIGRATION
--
-- Run this AFTER user_data_sync_migration.sql (and after the
-- current Sehat Saku database setup, if that file was installed).
--
-- Purpose:
-- 1. Ensure public.profiles has an email column.
-- 2. Backfill profile email from auth.users.
-- 3. Keep profile email synchronized only when Supabase Auth
--    actually commits an email change.
-- 4. Populate profile email for new users.
--
-- Supabase Auth remains the source of truth for the account email.
-- Do not update public.profiles.email directly from the browser.
-- ============================================================

-- 1. Add the profile email column if it is not present.
alter table public.profiles
  add column if not exists email text;

-- 2. Backfill existing profiles from the authoritative Auth table.
update public.profiles as p
set
  email = u.email,
  updated_at = now()
from auth.users as u
where u.id = p.id
  and p.email is distinct from u.email;

-- 3. Update the signup trigger function so newly created profiles
--    also receive the Auth email address.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (
    id,
    full_name,
    nickname,
    email,
    created_at,
    updated_at
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'nickname', ''),
    new.email,
    now(),
    now()
  )
  on conflict (id) do update
    set
      email = excluded.email,
      updated_at = now();

  return new;
end;
$$;

-- Ensure the signup trigger points to the function above.
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute procedure public.handle_new_user();

-- 4. Create a separate trigger function for a confirmed email change.
--    Supabase Auth updates auth.users.email only after its configured
--    email-change confirmation flow has completed.
create or replace function public.sync_auth_user_email_to_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is distinct from old.email then
    insert into public.profiles (
      id,
      full_name,
      email,
      created_at,
      updated_at
    )
    values (
      new.id,
      coalesce(new.raw_user_meta_data ->> 'full_name', ''),
      new.email,
      now(),
      now()
    )
    on conflict (id) do update
      set
        email = excluded.email,
        updated_at = now();
  end if;

  return new;
end;
$$;

-- 5. Replace the Auth email-change trigger without touching other triggers.
drop trigger if exists on_auth_user_email_updated on auth.users;

create trigger on_auth_user_email_updated
after update of email on auth.users
for each row
when (old.email is distinct from new.email)
execute procedure public.sync_auth_user_email_to_profile();

-- 6. This function is only intended to be called by its trigger.
revoke all on function public.sync_auth_user_email_to_profile() from public;
revoke all on function public.sync_auth_user_email_to_profile() from anon;
revoke all on function public.sync_auth_user_email_to_profile() from authenticated;

comment on column public.profiles.email is
  'Email address synchronized from auth.users; Supabase Auth is the source of truth.';

notify pgrst, 'reload schema';

-- ============================================================
-- END
-- ============================================================
