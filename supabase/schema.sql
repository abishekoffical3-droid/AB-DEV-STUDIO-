-- AB DEV STUDIO platform schema. Apply only to its dedicated Supabase project.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  username text unique,
  website text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) <= 254),
  company text,
  inquiry_type text not null default 'general' check (inquiry_type in ('general','website','mobile','backend','collaboration','support')),
  message text not null check (char_length(message) between 20 and 5000),
  status text not null default 'new' check (status in ('new','reviewing','replied','closed')),
  created_at timestamptz not null default now()
);
create table if not exists public.project_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 140),
  project_type text not null,
  description text not null check (char_length(description) between 20 and 6000),
  status text not null default 'submitted' check (status in ('submitted','reviewing','quoted','in_progress','completed','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null check (char_length(subject) between 3 and 160),
  message text not null check (char_length(message) between 10 and 5000),
  status text not null default 'open' check (status in ('open','in_progress','waiting','resolved','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  summary text not null,
  status text not null default 'in_development' check (status in ('concept','in_development','beta','released','paused')),
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.product_releases (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  version text not null,
  channel text not null default 'stable' check (channel in ('stable','beta','alpha')),
  release_notes text not null default '',
  download_url text,
  checksum_sha256 text,
  published boolean not null default false,
  released_at timestamptz,
  created_at timestamptz not null default now(),
  unique(product_id,version,channel)
);
create table if not exists public.site_content (
  id uuid primary key default gen_random_uuid(),
  content_key text not null unique,
  content jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  resource_type text not null,
  resource_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);


insert into public.products(slug,name,summary,status,is_public) values
('priya-ai','PRIYA AI','Hands-free, voice-first assistant experience.','in_development',true),
('nexora','NEXORA','A connected software platform in development.','in_development',true),
('ab-dev-app-store','AB DEV APP STORE','A marketplace concept for trusted digital software.','in_development',true)
on conflict(slug) do nothing;

create index if not exists project_requests_user_created_idx on public.project_requests(user_id,created_at desc);
create index if not exists support_tickets_user_created_idx on public.support_tickets(user_id,created_at desc);
create index if not exists product_releases_product_date_idx on public.product_releases(product_id,released_at desc);
create index if not exists audit_logs_created_idx on public.audit_logs(created_at desc);

alter table public.profiles enable row level security;
alter table public.contact_inquiries enable row level security;
alter table public.project_requests enable row level security;
alter table public.support_tickets enable row level security;
alter table public.products enable row level security;
alter table public.product_releases enable row level security;
alter table public.site_content enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists "Profiles select own or admin" on public.profiles;
create policy "Profiles select own or admin" on public.profiles for select to authenticated using ((select auth.uid())=id or ((select auth.jwt())->'app_metadata'->>'role')='admin');
drop policy if exists "Profiles insert own" on public.profiles;
create policy "Profiles insert own" on public.profiles for insert to authenticated with check ((select auth.uid())=id);
drop policy if exists "Profiles update own" on public.profiles;
create policy "Profiles update own" on public.profiles for update to authenticated using ((select auth.uid())=id) with check ((select auth.uid())=id);

drop policy if exists "Project requests owner access" on public.project_requests;
create policy "Project requests owner access" on public.project_requests for select to authenticated using ((select auth.uid())=user_id or ((select auth.jwt())->'app_metadata'->>'role')='admin');
drop policy if exists "Project requests owner create" on public.project_requests;
create policy "Project requests owner create" on public.project_requests for insert to authenticated with check ((select auth.uid())=user_id);
drop policy if exists "Support tickets owner access" on public.support_tickets;
create policy "Support tickets owner access" on public.support_tickets for select to authenticated using ((select auth.uid())=user_id or ((select auth.jwt())->'app_metadata'->>'role')='admin');
drop policy if exists "Support tickets owner create" on public.support_tickets;
create policy "Support tickets owner create" on public.support_tickets for insert to authenticated with check ((select auth.uid())=user_id);

drop policy if exists "Public reads published products" on public.products;
create policy "Public reads published products" on public.products for select to anon,authenticated using (is_public=true or ((select auth.jwt())->'app_metadata'->>'role')='admin');
drop policy if exists "Public reads published releases" on public.product_releases;
create policy "Public reads published releases" on public.product_releases for select to anon,authenticated using (published=true or ((select auth.jwt())->'app_metadata'->>'role')='admin');
drop policy if exists "Admin manages site content" on public.site_content;
create policy "Admin manages site content" on public.site_content for all to authenticated using (((select auth.jwt())->'app_metadata'->>'role')='admin') with check (((select auth.jwt())->'app_metadata'->>'role')='admin');
drop policy if exists "Admin reads audit logs" on public.audit_logs;
create policy "Admin reads audit logs" on public.audit_logs for select to authenticated using (((select auth.jwt())->'app_metadata'->>'role')='admin');

revoke all on public.contact_inquiries from anon,authenticated;
grant select,insert,update on public.profiles to authenticated;
grant select,insert on public.project_requests to authenticated;
grant select,insert on public.support_tickets to authenticated;
grant select on public.products,public.product_releases to anon,authenticated;
grant select,insert,update,delete on public.site_content to authenticated;
grant select on public.audit_logs to authenticated;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles(id,display_name)
  values(new.id,coalesce(new.raw_user_meta_data->>'display_name',new.raw_user_meta_data->>'full_name'))
  on conflict(id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- Supporting indexes added after the initial live security/performance review.
create index if not exists audit_logs_actor_id_idx on public.audit_logs(actor_id);
create index if not exists site_content_updated_by_idx on public.site_content(updated_by);

-- Live platform access policies and profile email support.
alter table public.profiles add column if not exists email text;
drop policy if exists "Admin updates profiles" on public.profiles;
create policy "Admin updates profiles" on public.profiles for update to authenticated
using ((select auth.jwt())->'app_metadata'->>'role'='admin')
with check ((select auth.jwt())->'app_metadata'->>'role'='admin');
drop policy if exists "Public can submit contact inquiries" on public.contact_inquiries;
create policy "Public can submit contact inquiries" on public.contact_inquiries for insert to anon,authenticated
with check (status='new' and char_length(name) between 2 and 100 and char_length(email)<=254 and char_length(message) between 20 and 5000);
drop policy if exists "Admin reads contact inquiries" on public.contact_inquiries;
create policy "Admin reads contact inquiries" on public.contact_inquiries for select to authenticated
using ((select auth.jwt())->'app_metadata'->>'role'='admin');
drop policy if exists "Admin updates contact inquiries" on public.contact_inquiries;
create policy "Admin updates contact inquiries" on public.contact_inquiries for update to authenticated
using ((select auth.jwt())->'app_metadata'->>'role'='admin')
with check ((select auth.jwt())->'app_metadata'->>'role'='admin');
drop policy if exists "Admin creates product releases" on public.product_releases;
create policy "Admin creates product releases" on public.product_releases for insert to authenticated
with check ((select auth.jwt())->'app_metadata'->>'role'='admin');
drop policy if exists "Admin updates product releases" on public.product_releases;
create policy "Admin updates product releases" on public.product_releases for update to authenticated
using ((select auth.jwt())->'app_metadata'->>'role'='admin')
with check ((select auth.jwt())->'app_metadata'->>'role'='admin');
drop policy if exists "Admin writes audit logs" on public.audit_logs;
create policy "Admin writes audit logs" on public.audit_logs for insert to authenticated
with check ((select auth.jwt())->'app_metadata'->>'role'='admin');
grant insert on public.contact_inquiries to anon,authenticated;
grant select,update on public.contact_inquiries to authenticated;
grant insert,update on public.product_releases to authenticated;
grant insert on public.audit_logs to authenticated;
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles(id,display_name,email)
  values(new.id,coalesce(new.raw_user_meta_data->>'display_name',new.raw_user_meta_data->>'full_name'),new.email)
  on conflict(id) do update set email=excluded.email;
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- Consolidate owner/admin profile updates into one permissive policy.
drop policy if exists "Admin updates profiles" on public.profiles;
drop policy if exists "Profiles update own" on public.profiles;
create policy "Profiles update own or admin" on public.profiles for update to authenticated
using ((select auth.uid())=id or (select auth.jwt())->'app_metadata'->>'role'='admin')
with check ((select auth.uid())=id or (select auth.jwt())->'app_metadata'->>'role'='admin');
