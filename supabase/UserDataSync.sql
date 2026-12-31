
-- ============================================================
-- SEHAT SAKU
-- USER DATA SYNC MIGRATION
-- File: supabase/user_data_sync_migration.sql
--
-- Tujuan:
-- 1. Menyimpan profil dan preferensi di Supabase.
-- 2. Menyimpan data ringkasan darurat di Supabase.
-- 3. Menyediakan tabel tanda vital.
-- 4. Menyediakan penyimpanan foto profil.
-- 5. Memastikan setiap pengguna hanya dapat mengakses datanya.
--
-- Identitas utama menggunakan auth.users.id (UUID),
-- bukan alamat email, agar data tetap terhubung ketika
-- pengguna mengganti alamat email.
-- ============================================================


-- ============================================================
-- 1. EXTENSIONS
-- ============================================================

create extension if not exists pgcrypto;


-- ============================================================
-- 2. PROFILE TABLE
-- ============================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,

  full_name text not null default '',
  nickname text not null default '',

  date_of_birth date,
  phone text,

  -- Emergency information
  blood_type text,
  emergency_contact_name text,
  emergency_contact_phone text,
  emergency_notes text,

  -- User preferences
  theme text not null default 'light',
  language text not null default 'id',

  -- Avatar path in Supabase Storage.
  -- Do not store base64 image data in this column.
  avatar_path text,

  -- Account-specific medication UI state.
  -- This is JSON so the application can preserve its
  -- existing medication reminder and taken-state structure.
  medication_preferences jsonb not null default '{}'::jsonb,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint profiles_theme_valid
    check (theme in ('light', 'dark', 'system')),

  constraint profiles_language_valid
    check (language in ('id', 'en'))
);


-- Add missing columns when profiles already exists.

alter table public.profiles
  add column if not exists nickname text not null default '',
  add column if not exists blood_type text,
  add column if not exists emergency_contact_name text,
  add column if not exists emergency_contact_phone text,
  add column if not exists emergency_notes text,
  add column if not exists theme text not null default 'light',
  add column if not exists language text not null default 'id',
  add column if not exists avatar_path text,
  add column if not exists medication_preferences jsonb
    not null default '{}'::jsonb;


-- ============================================================
-- 3. BACKFILL PROFILE ROWS
-- ============================================================

-- Ensure every existing Auth user has a profile row.
-- Existing profile values are not overwritten.

insert into public.profiles (
  id,
  full_name,
  created_at,
  updated_at
)
select
  u.id,
  coalesce(u.raw_user_meta_data ->> 'full_name', ''),
  now(),
  now()
from auth.users as u
on conflict (id) do nothing;


-- ============================================================
-- 4. MEDICAL VISITS
-- ============================================================

-- The existing application already uses follow_up_date.
-- Ensure the column exists for older database installations.

alter table public.medical_visits
  add column if not exists follow_up_date date;

create index if not exists medical_visits_user_follow_up_idx
  on public.medical_visits (user_id, follow_up_date);


-- ============================================================
-- 5. VITAL SIGNS TABLE
-- ============================================================

create table if not exists public.vital_signs (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    references public.profiles (id)
    on delete cascade,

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


-- Ensure compatibility if the table already exists.

alter table public.vital_signs
  add column if not exists submitted_at timestamptz
    not null default now(),
  add column if not exists systolic integer,
  add column if not exists diastolic integer,
  add column if not exists heart_rate integer,
  add column if not exists weight_kg numeric(6,2),
  add column if not exists temperature_c numeric(5,2),
  add column if not exists notes text,
  add column if not exists created_at timestamptz
    not null default now(),
  add column if not exists updated_at timestamptz
    not null default now();


create index if not exists vital_signs_user_recorded_date_idx
  on public.vital_signs (user_id, recorded_date desc);


create index if not exists vital_signs_user_submitted_at_idx
  on public.vital_signs (user_id, submitted_at desc);


-- ============================================================
-- 6. MEDICATION PREFERENCES
-- ============================================================

-- Medication reminder and taken-state preferences are stored
-- per account in profiles.medication_preferences.
--
-- The application will migrate its existing localStorage
-- values into this JSON column in a later application update.
--
-- Existing medication records remain in public.medications.


-- ============================================================
-- 7. PROFILE TRIGGER
-- ============================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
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


-- ============================================================
-- 8. ROW LEVEL SECURITY
-- ============================================================

alter table public.profiles enable row level security;
alter table public.medical_visits enable row level security;
alter table public.conditions enable row level security;
alter table public.allergies enable row level security;
alter table public.medications enable row level security;
alter table public.documents enable row level security;
alter table public.vital_signs enable row level security;


-- ============================================================
-- 9. PROFILE POLICIES
-- ============================================================

drop policy if exists "profiles_select_own"
  on public.profiles;

create policy "profiles_select_own"
on public.profiles
for select
to authenticated
using (
  id = (select auth.uid())
);


drop policy if exists "profiles_insert_own"
  on public.profiles;

create policy "profiles_insert_own"
on public.profiles
for insert
to authenticated
with check (
  id = (select auth.uid())
);


drop policy if exists "profiles_update_own"
  on public.profiles;

create policy "profiles_update_own"
on public.profiles
for update
to authenticated
using (
  id = (select auth.uid())
)
with check (
  id = (select auth.uid())
);


-- ============================================================
-- 10. MEDICAL VISIT POLICIES
-- ============================================================

drop policy if exists "medical_visits_owner_all"
  on public.medical_visits;

create policy "medical_visits_owner_all"
on public.medical_visits
for all
to authenticated
using (
  user_id = (select auth.uid())
)
with check (
  user_id = (select auth.uid())
);


-- ============================================================
-- 11. CONDITIONS POLICIES
-- ============================================================

drop policy if exists "conditions_owner_all"
  on public.conditions;

create policy "conditions_owner_all"
on public.conditions
for all
to authenticated
using (
  user_id = (select auth.uid())
)
with check (
  user_id = (select auth.uid())
);


-- ============================================================
-- 12. ALLERGIES POLICIES
-- ============================================================

drop policy if exists "allergies_owner_all"
  on public.allergies;

create policy "allergies_owner_all"
on public.allergies
for all
to authenticated
using (
  user_id = (select auth.uid())
)
with check (
  user_id = (select auth.uid())
);


-- ============================================================
-- 13. MEDICATIONS POLICIES
-- ============================================================

drop policy if exists "medications_owner_all"
  on public.medications;

create policy "medications_owner_all"
on public.medications
for all
to authenticated
using (
  user_id = (select auth.uid())
)
with check (
  user_id = (select auth.uid())
);


-- ============================================================
-- 14. DOCUMENTS POLICIES
-- ============================================================

drop policy if exists "documents_owner_all"
  on public.documents;

create policy "documents_owner_all"
on public.documents
for all
to authenticated
using (
  user_id = (select auth.uid())
)
with check (
  user_id = (select auth.uid())
);


-- ============================================================
-- 15. VITAL SIGNS POLICIES
-- ============================================================

drop policy if exists "vital_signs_owner_all"
  on public.vital_signs;

create policy "vital_signs_owner_all"
on public.vital_signs
for all
to authenticated
using (
  user_id = (select auth.uid())
)
with check (
  user_id = (select auth.uid())
);


-- ============================================================
-- 16. PROFILE AVATAR STORAGE
-- ============================================================

-- Create a private bucket for profile photos.
-- Existing bucket configuration is preserved.

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'profile-avatars',
  'profile-avatars',
  false,
  5242880,
  array[
    'image/jpeg',
    'image/png',
    'image/webp'
  ]
)
on conflict (id) do nothing;


-- ============================================================
-- 17. AVATAR STORAGE POLICIES
-- ============================================================

drop policy if exists "profile_avatars_select_own"
  on storage.objects;

create policy "profile_avatars_select_own"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);


drop policy if exists "profile_avatars_insert_own"
  on storage.objects;

create policy "profile_avatars_insert_own"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);


drop policy if exists "profile_avatars_update_own"
  on storage.objects;

create policy "profile_avatars_update_own"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);


drop policy if exists "profile_avatars_delete_own"
  on storage.objects;

create policy "profile_avatars_delete_own"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);


-- ============================================================
-- 18. EXISTING MEDICAL DOCUMENT STORAGE POLICIES
-- ============================================================

drop policy if exists "medical_docs_storage_select_own"
  on storage.objects;

create policy "medical_docs_storage_select_own"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'medical-documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);


drop policy if exists "medical_docs_storage_insert_own"
  on storage.objects;

create policy "medical_docs_storage_insert_own"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'medical-documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);


drop policy if exists "medical_docs_storage_update_own"
  on storage.objects;

create policy "medical_docs_storage_update_own"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'medical-documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'medical-documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);


drop policy if exists "medical_docs_storage_delete_own"
  on storage.objects;

create policy "medical_docs_storage_delete_own"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'medical-documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);


-- ============================================================
-- 19. GRANTS
-- ============================================================

grant select, insert, update
on public.profiles
to authenticated;

grant select, insert, update, delete
on public.vital_signs
to authenticated;


-- ============================================================
-- 20. MIGRATION COMPLETE
-- ============================================================

comment on table public.profiles is
  'Sehat Saku user profile and account preferences.';

comment on column public.profiles.medication_preferences is
  'Per-account medication reminder and taken-state preferences.';

comment on column public.profiles.avatar_path is
  'Private Supabase Storage path for the user profile avatar.';

comment on table public.vital_signs is
  'Sehat Saku vital sign records owned by individual authenticated users.';
