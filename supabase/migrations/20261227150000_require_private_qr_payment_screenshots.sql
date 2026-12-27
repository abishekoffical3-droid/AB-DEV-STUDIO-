-- Require a private payment proof image for every new QR payment submission.
alter table public.payment_submissions
  add column if not exists screenshot_path text,
  add column if not exists screenshot_sha256 text;

create unique index if not exists payment_submissions_screenshot_sha256_uidx
  on public.payment_submissions(screenshot_sha256)
  where screenshot_sha256 is not null;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('payment-proofs','payment-proofs',false,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
set public=false,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp'];


drop policy if exists "Payment proofs upload own folder" on storage.objects;
create policy "Payment proofs upload own folder"
on storage.objects for insert to authenticated
with check (
  bucket_id='payment-proofs'
  and (storage.foldername(name))[1]=(select auth.uid())::text
);

drop policy if exists "Payment proofs admin read" on storage.objects;
create policy "Payment proofs admin read"
on storage.objects for select to authenticated
using (
  bucket_id='payment-proofs'
  and (select auth.jwt())->'app_metadata'->>'role'='admin'
);

drop policy if exists "Payment proofs owner cleanup" on storage.objects;
create policy "Payment proofs owner cleanup"
on storage.objects for delete to authenticated
using (
  bucket_id='payment-proofs'
  and (storage.foldername(name))[1]=(select auth.uid())::text
);

drop function if exists public.submit_qr_payment(uuid,text,text,text);
create or replace function public.submit_qr_payment(
  p_product_id uuid,
  p_payer_name text,
  p_transaction_reference text,
  p_note text,
  p_screenshot_path text,
  p_screenshot_sha256 text
)
returns uuid
language plpgsql
security definer
set search_path=''
as $$
declare
  v_user uuid:=auth.uid();
  v_product record;
  v_order_id uuid;
  v_submission_id uuid;
begin
  if v_user is null then raise exception 'Sign in required'; end if;
  if char_length(trim(coalesce(p_payer_name,''))) not between 2 and 120 then raise exception 'Enter the payer name'; end if;
  if char_length(trim(coalesce(p_transaction_reference,''))) not between 4 and 120 then raise exception 'Enter a valid transaction reference'; end if;
  if char_length(coalesce(p_note,''))>1000 then raise exception 'Payment note is too long'; end if;
  if coalesce(p_screenshot_path,'') !~ ('^'||v_user::text||'/[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp)$') then
    raise exception 'A valid payment screenshot is required';
  end if;
  if coalesce(p_screenshot_sha256,'') !~ '^[0-9a-f]{64}$' then raise exception 'Invalid screenshot fingerprint'; end if;

  select id,price_minor,currency,is_paid,is_public into v_product
  from public.products where id=p_product_id;
  if not found or not v_product.is_public or not v_product.is_paid or coalesce(v_product.price_minor,0)<=0 then
    raise exception 'Paid product unavailable';
  end if;

  insert into public.product_orders(user_id,product_id,amount_minor,currency,status,payment_provider)
  values(v_user,v_product.id,v_product.price_minor,v_product.currency,'pending','bank_qr')
  returning id into v_order_id;

  insert into public.payment_submissions(
    order_id,user_id,payer_name,transaction_reference,note,screenshot_path,screenshot_sha256
  ) values (
    v_order_id,v_user,trim(p_payer_name),trim(p_transaction_reference),
    trim(coalesce(p_note,'')),p_screenshot_path,p_screenshot_sha256
  ) returning id into v_submission_id;

  return v_submission_id;
end;
$$;

revoke all on function public.submit_qr_payment(uuid,text,text,text,text,text) from public,anon;
grant execute on function public.submit_qr_payment(uuid,text,text,text,text,text) to authenticated;

create or replace function public.review_qr_payment(p_submission_id uuid,p_approve boolean)
returns jsonb
language plpgsql
security definer
set search_path=''
as $$
declare
  v_admin uuid:=auth.uid();
  v_submission public.payment_submissions%rowtype;
begin
  if v_admin is null or coalesce((auth.jwt()->'app_metadata'->>'role'),'')<>'admin' then
    raise exception 'Admin access required';
  end if;
  select * into v_submission
  from public.payment_submissions
  where id=p_submission_id
  for update;
  if not found then raise exception 'Payment not found'; end if;
  if v_submission.status<>'pending' then raise exception 'Payment already reviewed'; end if;

  if p_approve and (
    v_submission.screenshot_path is null
    or v_submission.screenshot_sha256 is null
    or not exists(
      select 1 from storage.objects
      where bucket_id='payment-proofs' and name=v_submission.screenshot_path
    )
  ) then
    raise exception 'A stored payment screenshot is required before approval';
  end if;

  update public.payment_submissions
  set status=case when p_approve then 'approved' else 'rejected' end,
      reviewed_at=now(),reviewed_by=v_admin
  where id=p_submission_id;

  if p_approve then
    update public.product_orders
    set status='paid',verified_at=now()
    where id=v_submission.order_id and status='pending';
    if not found then raise exception 'Order is not pending'; end if;
    insert into public.product_entitlements(user_id,product_id,order_id)
    select user_id,product_id,id from public.product_orders where id=v_submission.order_id
    on conflict(order_id) do nothing;
  else
    update public.product_orders set status='failed'
    where id=v_submission.order_id and status='pending';
  end if;

  insert into public.audit_logs(actor_id,action,resource_type,resource_id,metadata)
  values(v_admin,case when p_approve then 'payment.qr.approved' else 'payment.qr.rejected' end,
    'payment_submission',p_submission_id::text,jsonb_build_object('order_id',v_submission.order_id));
  return jsonb_build_object('submission_id',p_submission_id,'status',case when p_approve then 'approved' else 'rejected' end);
end;
$$;
revoke all on function public.review_qr_payment(uuid,boolean) from public,anon;
grant execute on function public.review_qr_payment(uuid,boolean) to authenticated;
