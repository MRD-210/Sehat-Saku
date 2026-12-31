-- ============================================================
-- SEHAT SAKU — DATABASE SETUP & REPAIR MIGRATION
-- Safe to run more than once. Does not use schema.sql.
--
-- Covers the tables expected by the current application, user
-- profile sync, vital signs, private Storage buckets, RLS and
-- the account-deletion RPC.
--
-- Account deletion from the app uses the delete-own-user Edge
-- Function to remove private Storage files before Auth deletion.
-- The RPC below remains available for controlled SQL-side use.
-- ============================================================

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- 1. PROFILES
-- ------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  nickname text not null default '',
  date_of_birth date,
  phone text,
  blood_type text,
  emergency_contact_name text,
  emergency_contact_phone text,
  emergency_notes text,
  theme text not null default 'light',
  language text not null default 'id',
  avatar_path text,
  medication_preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists full_name text not null default '',
  add column if not exists nickname text not null default '',
  add column if not exists date_of_birth date,
  add column if not exists phone text,
  add column if not exists blood_type text,
  add column if not exists emergency_contact_name text,
  add column if not exists emergency_contact_phone text,
  add column if not exists emergency_notes text,
  add column if not exists theme text not null default 'light',
  add column if not exists language text not null default 'id',
  add column if not exists avatar_path text,
  add column if not exists medication_preferences jsonb not null default '{}'::jsonb,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

-- ------------------------------------------------------------
-- 2. CORE HEALTH RECORD TABLES
-- These are created only if they do not already exist.
-- ------------------------------------------------------------

create table if not exists public.medical_visits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  visit_date date not null default current_date,
  follow_up_date date,
  facility_name text,
  visit_type text not null default 'Visit',
  reason text not null,
  summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.medical_visits
  add column if not exists user_id uuid,
  add column if not exists visit_date date not null default current_date,
  add column if not exists facility_name text,
  add column if not exists visit_type text not null default 'Visit',
  add column if not exists reason text not null default '',
  add column if not exists summary text,
  add column if not exists follow_up_date date,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.medications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  medication_name text not null,
  dosage text,
  frequency text,
  status text not null default 'unknown',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.medications
  add column if not exists user_id uuid,
  add column if not exists medication_name text not null default '',
  add column if not exists dosage text,
  add column if not exists frequency text,
  add column if not exists status text not null default 'unknown',
  add column if not exists notes text,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.allergies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  allergen_name text not null,
  reaction text,
  severity text not null default 'unknown',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.allergies
  add column if not exists user_id uuid,
  add column if not exists allergen_name text not null default '',
  add column if not exists reaction text,
  add column if not exists severity text not null default 'unknown',
  add column if not exists notes text,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.conditions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  condition_name text not null,
  status text not null default 'unknown',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.conditions
  add column if not exists user_id uuid,
  add column if not exists condition_name text not null default '',
  add column if not exists status text not null default 'unknown',
  add column if not exists notes text,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  visit_id uuid references public.medical_visits(id) on delete set null,
  title text not null,
  storage_path text not null,
  original_filename text not null,
  mime_type text not null,
  file_size_bytes bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.documents
  add column if not exists user_id uuid,
  add column if not exists visit_id uuid,
  add column if not exists title text not null default '',
  add column if not exists storage_path text,
  add column if not exists original_filename text,
  add column if not exists mime_type text,
  add column if not exists file_size_bytes bigint not null default 0,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

-- Add user ownership foreign keys only when all existing non-null
-- values refer to real Auth users. Existing rows are never discarded.
do $$
declare
  item record;
  has_orphans boolean;
begin
  for item in
    select *
    from (values
      ('medical_visits', 'medical_visits_user_id_fkey'),
      ('medications', 'medications_user_id_fkey'),
      ('allergies', 'allergies_user_id_fkey'),
      ('conditions', 'conditions_user_id_fkey'),
      ('documents', 'documents_user_id_fkey')
    ) as t(table_name, constraint_name)
  loop
    if not exists (
      select 1
      from pg_constraint
      where conname = item.constraint_name
        and conrelid = to_regclass('public.' || item.table_name)
    ) then
      execute format(
        'select exists (select 1 from public.%I t left join auth.users u on u.id = t.user_id where t.user_id is not null and u.id is null)',
        item.table_name
      ) into has_orphans;

      if not has_orphans then
        execute format(
          'alter table public.%I add constraint %I foreign key (user_id) references auth.users(id) on delete cascade',
          item.table_name,
          item.constraint_name
        );
      else
        raise notice 'Skipping % because existing rows contain unknown user_id values. Review ownership before adding the foreign key.', item.constraint_name;
      end if;
    end if;
  end loop;
end;
$$;

-- Add an optional document-to-visit relationship only when no
-- existing document points to a missing visit.
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'documents_visit_id_fkey'
      and conrelid = 'public.documents'::regclass
  ) and not exists (
    select 1
    from public.documents d
    left join public.medical_visits v on v.id = d.visit_id
    where d.visit_id is not null and v.id is null
  ) then
    alter table public.documents
      add constraint documents_visit_id_fkey
      foreign key (visit_id)
      references public.medical_visits(id)
      on delete set null;
  end if;
end;
$$;

-- ------------------------------------------------------------
-- 3. VITAL SIGNS
-- ------------------------------------------------------------

create table if not exists public.vital_signs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  recorded_date date not null default current_date,
  submitted_at timestamptz not null default now(),
  systolic integer,
  diastolic integer,
  heart_rate integer,
  weight_kg numeric(6,2),
  temperature_c numeric(5,2),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.vital_signs
  add column if not exists user_id uuid,
  add column if not exists recorded_date date not null default current_date,
  add column if not exists submitted_at timestamptz not null default now(),
  add column if not exists systolic integer,
  add column if not exists diastolic integer,
  add column if not exists heart_rate integer,
  add column if not exists weight_kg numeric(6,2),
  add column if not exists temperature_c numeric(5,2),
  add column if not exists notes text,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

-- ------------------------------------------------------------
-- 4. PROFILE CREATION TRIGGER & EXISTING USERS
-- ------------------------------------------------------------

insert into public.profiles (id, full_name, created_at, updated_at)
select
  u.id,
  coalesce(u.raw_user_meta_data ->> 'full_name', ''),
  now(),
  now()
from auth.users as u
on conflict (id) do nothing;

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
    created_at,
    updated_at
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'nickname', ''),
    now(),
    now()
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute procedure public.handle_new_user();

-- ------------------------------------------------------------
-- 5. INDEXES
-- ------------------------------------------------------------

create index if not exists medical_visits_user_date_idx
  on public.medical_visits (user_id, visit_date desc);

create index if not exists medical_visits_user_follow_up_idx
  on public.medical_visits (user_id, follow_up_date);

create index if not exists medications_user_created_idx
  on public.medications (user_id, created_at desc);

create index if not exists allergies_user_created_idx
  on public.allergies (user_id, created_at desc);

create index if not exists conditions_user_created_idx
  on public.conditions (user_id, created_at desc);

create index if not exists documents_user_created_idx
  on public.documents (user_id, created_at desc);

create index if not exists documents_visit_id_idx
  on public.documents (visit_id);

create index if not exists vital_signs_user_recorded_date_idx
  on public.vital_signs (user_id, recorded_date desc);

create index if not exists vital_signs_user_submitted_at_idx
  on public.vital_signs (user_id, submitted_at desc);

-- ------------------------------------------------------------
-- 6. ROW LEVEL SECURITY
-- ------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.medical_visits enable row level security;
alter table public.medications enable row level security;
alter table public.allergies enable row level security;
alter table public.conditions enable row level security;
alter table public.documents enable row level security;
alter table public.vital_signs enable row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own
on public.profiles for select to authenticated
using (id = (select auth.uid()));

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own
on public.profiles for insert to authenticated
with check (id = (select auth.uid()));

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

drop policy if exists medical_visits_owner_all on public.medical_visits;
create policy medical_visits_owner_all
on public.medical_visits for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists medications_owner_all on public.medications;
create policy medications_owner_all
on public.medications for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists allergies_owner_all on public.allergies;
create policy allergies_owner_all
on public.allergies for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists conditions_owner_all on public.conditions;
create policy conditions_owner_all
on public.conditions for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists documents_owner_all on public.documents;
create policy documents_owner_all
on public.documents for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists vital_signs_owner_all on public.vital_signs;
create policy vital_signs_owner_all
on public.vital_signs for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.medical_visits to authenticated;
grant select, insert, update, delete on public.medications to authenticated;
grant select, insert, update, delete on public.allergies to authenticated;
grant select, insert, update, delete on public.conditions to authenticated;
grant select, insert, update, delete on public.documents to authenticated;
grant select, insert, update, delete on public.vital_signs to authenticated;

-- ------------------------------------------------------------
-- 7. PRIVATE STORAGE BUCKETS
-- ------------------------------------------------------------

insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
values (
  'medical-documents',
  'medical-documents',
  false,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png']::text[]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
values (
  'profile-avatars',
  'profile-avatars',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Medical document storage policies.
drop policy if exists medical_docs_storage_select_own on storage.objects;
create policy medical_docs_storage_select_own
on storage.objects for select to authenticated
using (
  bucket_id = 'medical-documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists medical_docs_storage_insert_own on storage.objects;
create policy medical_docs_storage_insert_own
on storage.objects for insert to authenticated
with check (
  bucket_id = 'medical-documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists medical_docs_storage_update_own on storage.objects;
create policy medical_docs_storage_update_own
on storage.objects for update to authenticated
using (
  bucket_id = 'medical-documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'medical-documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists medical_docs_storage_delete_own on storage.objects;
create policy medical_docs_storage_delete_own
on storage.objects for delete to authenticated
using (
  bucket_id = 'medical-documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

-- Profile avatar storage policies.
drop policy if exists profile_avatars_select_own on storage.objects;
create policy profile_avatars_select_own
on storage.objects for select to authenticated
using (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists profile_avatars_insert_own on storage.objects;
create policy profile_avatars_insert_own
on storage.objects for insert to authenticated
with check (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists profile_avatars_update_own on storage.objects;
create policy profile_avatars_update_own
on storage.objects for update to authenticated
using (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists profile_avatars_delete_own on storage.objects;
create policy profile_avatars_delete_own
on storage.objects for delete to authenticated
using (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

-- ------------------------------------------------------------
-- 8. ACCOUNT DELETION SAFETY
-- The app uses the delete-own-user Edge Function, which removes
-- private Storage objects through the Storage API before deleting Auth.
-- Disable the old direct-delete RPC so clients cannot bypass Storage cleanup.

create or replace function public.delete_own_user()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  raise exception 'Use the delete-own-user Edge Function for account deletion.';
end;
$$;

revoke all on function public.delete_own_user() from public;
revoke all on function public.delete_own_user() from anon;
revoke all on function public.delete_own_user() from authenticated;

comment on table public.profiles is
  'Sehat Saku user profile and account preferences.';

comment on column public.profiles.medication_preferences is
  'Per-account medication reminder and taken-state preferences.';

comment on column public.profiles.avatar_path is
  'Private Storage path for the user profile avatar.';

comment on table public.vital_signs is
  'Sehat Saku vital sign records owned by individual authenticated users.';

comment on column public.documents.visit_id is
  'Optional related medical visit for the uploaded document.';
