-- Backfill profiles for accounts created before the profile trigger was installed.
insert into public.profiles (id, display_name, email)
select
  u.id,
  coalesce(
    nullif(trim(u.raw_user_meta_data->>'display_name'), ''),
    nullif(trim(u.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(u.raw_user_meta_data->>'name'), ''),
    split_part(coalesce(u.email, ''), '@', 1),
    'Member'
  ),
  u.email
from auth.users u
on conflict (id) do update
set email = excluded.email
where public.profiles.email is distinct from excluded.email;

-- Public callers must never submit payments, record downloads, or review payments.
-- Signed-in RPCs retain their internal auth.uid()/CEO checks.
revoke execute on function public.record_product_download(uuid) from anon;
revoke execute on function public.submit_qr_payment(uuid,text,text,text,text,text) from anon;
revoke execute on function public.review_qr_payment(uuid,boolean) from anon;
