create or replace function public.record_product_download(p_release_id uuid)
returns integer language plpgsql security definer set search_path=''
as $$
declare v_user uuid:=auth.uid(); v_count integer; v_product_id uuid; v_is_paid boolean; v_enabled boolean;
begin
 if v_user is null then raise exception 'Authentication required'; end if;
 select p.id,p.is_paid,p.download_enabled into v_product_id,v_is_paid,v_enabled
 from public.product_releases r join public.products p on p.id=r.product_id
 where r.id=p_release_id and r.published=true and p.is_public=true;
 if not found then raise exception 'This release is not currently available'; end if;
 if v_is_paid then
  if not exists(select 1 from public.product_entitlements e where e.user_id=v_user and e.product_id=v_product_id and (e.expires_at is null or e.expires_at>now())) then raise exception 'A verified purchase is required'; end if;
 elsif not v_enabled then raise exception 'Free downloads are disabled'; end if;
 insert into public.download_events(release_id,user_id) values(p_release_id,v_user) on conflict(release_id,user_id) do nothing;
 select count(*)::integer into v_count from public.download_events where release_id=p_release_id;
 return v_count;
end;$$;
revoke all on function public.record_product_download(uuid) from public,anon;
grant execute on function public.record_product_download(uuid) to authenticated;
