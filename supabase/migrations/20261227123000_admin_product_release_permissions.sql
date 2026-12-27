drop policy if exists "products admin update" on public.products;
drop policy if exists "products admin manage" on public.products;
create policy "products admin manage" on public.products for all to authenticated
using ((select auth.jwt())->'app_metadata'->>'role'='admin')
with check ((select auth.jwt())->'app_metadata'->>'role'='admin');
grant select,insert,update,delete on public.products to authenticated;
drop policy if exists "Admin creates product releases" on public.product_releases;
drop policy if exists "Admin updates product releases" on public.product_releases;
drop policy if exists "product releases admin manage" on public.product_releases;
create policy "product releases admin manage" on public.product_releases for all to authenticated
using ((select auth.jwt())->'app_metadata'->>'role'='admin')
with check ((select auth.jwt())->'app_metadata'->>'role'='admin');
grant select,insert,update,delete on public.product_releases to authenticated;
