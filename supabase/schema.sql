create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  date_of_birth date,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.medical_visits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  visit_date date not null,
  facility_name text,
  visit_type text,
  reason text,
  summary text,
  follow_up_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint medical_visits_id_user_id_unique unique (id, user_id)
);

create table if not exists public.conditions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  condition_name text not null,
  diagnosed_date date,
  status text not null default 'unknown'
    check (status in ('active', 'resolved', 'unknown')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.allergies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  allergen_name text not null,
  reaction text,
  severity text not null default 'unknown'
    check (severity in ('mild', 'moderate', 'severe', 'unknown')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.medications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  medication_name text not null,
  dosage text,
  frequency text,
  start_date date,
  end_date date,
  status text not null default 'unknown'
    check (status in ('taking', 'stopped', 'unknown')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint medication_dates_valid check (
    start_date is null or end_date is null or end_date >= start_date
  )
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  visit_id uuid,
  title text not null,
  original_filename text not null,
  storage_path text not null unique,
  mime_type text not null check (
    mime_type in ('application/pdf', 'image/jpeg', 'image/png')
  ),
  file_size_bytes bigint not null check (file_size_bytes > 0 and file_size_bytes <= 10485760),
  uploaded_at timestamptz not null default now(),
  constraint documents_visit_same_owner_fk
    foreign key (visit_id, user_id)
    references public.medical_visits (id, user_id)
    on delete restrict
);

create index if not exists medical_visits_user_visit_date_idx
  on public.medical_visits (user_id, visit_date desc);
create index if not exists conditions_user_id_idx
  on public.conditions (user_id);
create index if not exists allergies_user_id_idx
  on public.allergies (user_id);
create index if not exists medications_user_id_idx
  on public.medications (user_id);
create index if not exists documents_user_uploaded_at_idx
  on public.documents (user_id, uploaded_at desc);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.medical_visits enable row level security;
alter table public.conditions enable row level security;
alter table public.allergies enable row level security;
alter table public.medications enable row level security;
alter table public.documents enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles for select to authenticated
using (id = (select auth.uid()));

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

drop policy if exists "medical_visits_owner_all" on public.medical_visits;
create policy "medical_visits_owner_all"
on public.medical_visits for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "conditions_owner_all" on public.conditions;
create policy "conditions_owner_all"
on public.conditions for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "allergies_owner_all" on public.allergies;
create policy "allergies_owner_all"
on public.allergies for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "medications_owner_all" on public.medications;
create policy "medications_owner_all"
on public.medications for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "documents_owner_all" on public.documents;
create policy "documents_owner_all"
on public.documents for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "medical_docs_storage_select_own" on storage.objects;
create policy "medical_docs_storage_select_own"
on storage.objects for select to authenticated
using (
  bucket_id = 'medical-documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "medical_docs_storage_insert_own" on storage.objects;
create policy "medical_docs_storage_insert_own"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'medical-documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "medical_docs_storage_update_own" on storage.objects;
create policy "medical_docs_storage_update_own"
on storage.objects for update to authenticated
using (
  bucket_id = 'medical-documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'medical-documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "medical_docs_storage_delete_own" on storage.objects;
create policy "medical_docs_storage_delete_own"
on storage.objects for delete to authenticated
using (
  bucket_id = 'medical-documents'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);