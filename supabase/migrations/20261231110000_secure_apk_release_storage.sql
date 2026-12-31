-- Private APK release storage: only trusted admins may upload/manage files.
-- Signed download URLs are issued only to signed-in users with an eligible published release.
drop policy if exists "Studio admins upload release APKs" on storage.objects;
create policy "Studio admins upload release APKs"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'control-hub-releases'
  and (select auth.jwt())->'app_metadata'->>'role' = 'admin'
);

drop policy if exists "Studio admins read release APKs" on storage.objects;
create policy "Studio admins read release APKs"
on storage.objects for select to authenticated
using (
  bucket_id = 'control-hub-releases'
  and (select auth.jwt())->'app_metadata'->>'role' = 'admin'
);

drop policy if exists "Eligible members read published release APKs" on storage.objects;
create policy "Eligible members read published release APKs"
on storage.objects for select to authenticated
using (
  bucket_id = 'control-hub-releases'
  and exists (
    select 1
    from public.product_releases r
    join public.products p on p.id = r.product_id
    where r.storage_path = storage.objects.name
      and r.published = true
      and p.is_public = true
      and (
        (p.is_paid = false and p.download_enabled = true)
        or (
          p.is_paid = true
          and exists (
            select 1 from public.product_entitlements e
            where e.product_id = p.id
              and e.user_id = (select auth.uid())
              and (e.expires_at is null or e.expires_at > now())
          )
        )
      )
  )
);

drop policy if exists "Studio admins delete release APKs" on storage.objects;
create policy "Studio admins delete release APKs"
on storage.objects for delete to authenticated
using (
  bucket_id = 'control-hub-releases'
  and (select auth.jwt())->'app_metadata'->>'role' = 'admin'
);
