-- AB DEV STUDIO initial schema foundation
-- Apply only after selecting/creating the dedicated Supabase project.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  company text,
  inquiry_type text not null default 'general',
  message text not null,
  status text not null default 'new' check (status in ('new','reviewing','replied','closed')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.contact_inquiries enable row level security;

create policy "Users can view their own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "Users can create their own profile" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "Users can update their own profile" on public.profiles
  for update to authenticated using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- No public insert policy on inquiries: submit through a validated server endpoint
-- using a server-side secret, with rate limiting and spam protection.
revoke all on public.contact_inquiries from anon, authenticated;
