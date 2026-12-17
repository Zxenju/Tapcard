-- TapCard Supabase Schema & RLS Policies
-- Run this in your Supabase SQL Editor

-- Enable UUID helper if not already enabled
create extension if not exists "pgcrypto";

-- 1. Profiles table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  slug text not null unique,
  business_name text not null,
  bio text,
  avatar_url text,
  phone text,
  email text,
  theme_color text not null default '#111827',
  bg_color text not null default '#ffffff',
  created_at timestamptz not null default now(),
  constraint profiles_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create index if not exists profiles_slug_idx on public.profiles (slug);

-- 2. Links table
create table if not exists public.links (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  url text not null,
  sort_order int not null default 0,
  clicks int not null default 0
);

create index if not exists links_profile_sort_idx on public.links (profile_id, sort_order);

-- 3. Scans table
create table if not exists public.scans (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  source text not null default 'direct' check (source in ('qr', 'nfc', 'direct')),
  created_at timestamptz not null default now()
);

create index if not exists scans_profile_created_idx on public.scans (profile_id, created_at desc);

-- 4. Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.links enable row level security;
alter table public.scans enable row level security;

-- Profiles: public read, owner write
drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
create policy "Public profiles are viewable by everyone"
  on public.profiles
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Users can delete their own profile" on public.profiles;
create policy "Users can delete their own profile"
  on public.profiles
  for delete
  to authenticated
  using (auth.uid() = id);

-- Links: public read, owner write
drop policy if exists "Public links are viewable by everyone" on public.links;
create policy "Public links are viewable by everyone"
  on public.links
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Owners can insert links" on public.links;
create policy "Owners can insert links"
  on public.links
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.profiles
      where profiles.id = links.profile_id
        and profiles.id = auth.uid()
    )
  );

drop policy if exists "Owners can update links" on public.links;
create policy "Owners can update links"
  on public.links
  for update
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = links.profile_id
        and profiles.id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.profiles
      where profiles.id = links.profile_id
        and profiles.id = auth.uid()
    )
  );

drop policy if exists "Owners can delete links" on public.links;
create policy "Owners can delete links"
  on public.links
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = links.profile_id
        and profiles.id = auth.uid()
    )
  );

-- Scans: public insert for valid profiles, owner read
drop policy if exists "Anyone can record a valid scan" on public.scans;
create policy "Anyone can record a valid scan"
  on public.scans
  for insert
  to anon, authenticated
  with check (
    source in ('qr', 'nfc', 'direct')
    and exists (
      select 1 from public.profiles
      where profiles.id = scans.profile_id
    )
  );

drop policy if exists "Owners can view their own scans" on public.scans;
create policy "Owners can view their own scans"
  on public.scans
  for select
  to authenticated
  using (profile_id = auth.uid());

-- Table-level grants required alongside RLS policies
grant usage on schema public to anon, authenticated;
grant select on table public.profiles, public.links to anon, authenticated;
grant insert, update, delete on table public.profiles, public.links to authenticated;
grant insert on table public.scans to anon, authenticated;
grant select on table public.scans to authenticated;

-- 5. Atomic click counter RPC (safe for public visitors without exposing link update RLS)
create or replace function public.increment_link_click(target_link_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.links
  set clicks = clicks + 1
  where id = target_link_id;
end;
$$;

grant execute on function public.increment_link_click(uuid) to anon, authenticated;

-- 6. Public Storage Bucket for avatars
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do update set public = true;

drop policy if exists "Avatar images are publicly accessible" on storage.objects;
create policy "Avatar images are publicly accessible"
  on storage.objects
  for select
  to public
  using (bucket_id = 'avatars');

drop policy if exists "Authenticated users can upload their own avatar" on storage.objects;
create policy "Authenticated users can upload their own avatar"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Authenticated users can update their own avatar" on storage.objects;
create policy "Authenticated users can update their own avatar"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Authenticated users can delete their own avatar" on storage.objects;
create policy "Authenticated users can delete their own avatar"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
