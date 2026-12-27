create table if not exists public.studio_reviews(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null unique references auth.users(id) on delete cascade,
 rating smallint not null check(rating between 1 and 5),
 review text not null default '' check(char_length(review)<=1200),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.studio_reviews enable row level security;
drop policy if exists "studio reviews public read" on public.studio_reviews;
create policy "studio reviews public read" on public.studio_reviews for select to anon,authenticated using(true);
drop policy if exists "studio reviews owner insert" on public.studio_reviews;
create policy "studio reviews owner insert" on public.studio_reviews for insert to authenticated with check((select auth.uid())=user_id);
drop policy if exists "studio reviews owner update" on public.studio_reviews;
create policy "studio reviews owner update" on public.studio_reviews for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
grant select on public.studio_reviews to anon,authenticated;
grant insert,update on public.studio_reviews to authenticated;
