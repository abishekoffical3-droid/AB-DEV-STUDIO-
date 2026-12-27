-- QR payment workflow and least-privilege RPC grants.
create table if not exists public.payment_submissions (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null unique references public.product_orders(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 payer_name text not null check(char_length(payer_name) between 2 and 120),
 transaction_reference text not null unique check(char_length(transaction_reference) between 4 and 120),
 note text not null default '' check(char_length(note)<=1000),
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 created_at timestamptz not null default now(),
 reviewed_at timestamptz,
 reviewed_by uuid references auth.users(id) on delete set null
);
create index if not exists payment_submissions_user_created_idx on public.payment_submissions(user_id,created_at desc);
create index if not exists payment_submissions_status_created_idx on public.payment_submissions(status,created_at desc);
alter table public.payment_submissions enable row level security;
drop policy if exists "payment submission owner reads own" on public.payment_submissions;
create policy "payment submission owner reads own" on public.payment_submissions for select to authenticated using((select auth.uid())=user_id);
drop policy if exists "payment submission admin reads" on public.payment_submissions;
create policy "payment submission admin reads" on public.payment_submissions for select to authenticated using((select auth.jwt())->'app_metadata'->>'role'='admin');
drop policy if exists "payment submission admin updates" on public.payment_submissions;
create policy "payment submission admin updates" on public.payment_submissions for update to authenticated using((select auth.jwt())->'app_metadata'->>'role'='admin') with check((select auth.jwt())->'app_metadata'->>'role'='admin');
grant select,update on public.payment_submissions to authenticated;
revoke insert,update,delete on public.product_orders from authenticated;
grant select on public.product_orders to authenticated;
drop policy if exists "order owner read" on public.product_orders;
create policy "order owner read" on public.product_orders for select to authenticated using((select auth.uid())=user_id);
drop policy if exists "order admin manage" on public.product_orders;
create policy "order admin manage" on public.product_orders for all to authenticated using((select auth.jwt())->'app_metadata'->>'role'='admin') with check((select auth.jwt())->'app_metadata'->>'role'='admin');
drop policy if exists "entitlement owner read" on public.product_entitlements;
create policy "entitlement owner read" on public.product_entitlements for select to authenticated using((select auth.uid())=user_id);
drop policy if exists "entitlement admin manage" on public.product_entitlements;
create policy "entitlement admin manage" on public.product_entitlements for all to authenticated using((select auth.jwt())->'app_metadata'->>'role'='admin') with check((select auth.jwt())->'app_metadata'->>'role'='admin');
create or replace function public.submit_qr_payment(p_product_id uuid,p_payer_name text,p_transaction_reference text,p_note text default '')
returns uuid language plpgsql security definer set search_path=''
as $$
declare v_user uuid:=auth.uid(); v_product record; v_order_id uuid; v_submission_id uuid;
begin
 if v_user is null then raise exception 'Sign in required'; end if;
 if char_length(trim(coalesce(p_payer_name,''))) not between 2 and 120 then raise exception 'Enter the payer name'; end if;
 if char_length(trim(coalesce(p_transaction_reference,''))) not between 4 and 120 then raise exception 'Enter a valid transaction reference'; end if;
 if char_length(coalesce(p_note,''))>1000 then raise exception 'Payment note is too long'; end if;
 select id,price_minor,currency,is_paid,is_public into v_product from public.products where id=p_product_id;
 if not found or not v_product.is_public or not v_product.is_paid or coalesce(v_product.price_minor,0)<=0 then raise exception 'Paid product unavailable'; end if;
 insert into public.product_orders(user_id,product_id,amount_minor,currency,status,payment_provider) values(v_user,v_product.id,v_product.price_minor,v_product.currency,'pending','bank_qr') returning id into v_order_id;
 insert into public.payment_submissions(order_id,user_id,payer_name,transaction_reference,note) values(v_order_id,v_user,trim(p_payer_name),trim(p_transaction_reference),trim(coalesce(p_note,''))) returning id into v_submission_id;
 return v_submission_id;
end;$$;
revoke all on function public.submit_qr_payment(uuid,text,text,text) from public,anon;
grant execute on function public.submit_qr_payment(uuid,text,text,text) to authenticated;
create or replace function public.review_qr_payment(p_submission_id uuid,p_approve boolean)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_admin uuid:=auth.uid(); v_submission public.payment_submissions%rowtype;
begin
 if v_admin is null or coalesce((auth.jwt()->'app_metadata'->>'role'),'')<>'admin' then raise exception 'Admin access required'; end if;
 select * into v_submission from public.payment_submissions where id=p_submission_id for update;
 if not found then raise exception 'Payment not found'; end if;
 if v_submission.status<>'pending' then raise exception 'Payment already reviewed'; end if;
 update public.payment_submissions set status=case when p_approve then 'approved' else 'rejected' end,reviewed_at=now(),reviewed_by=v_admin where id=p_submission_id;
 if p_approve then
  update public.product_orders set status='paid',verified_at=now() where id=v_submission.order_id and status='pending';
  if not found then raise exception 'Order is not pending'; end if;
  insert into public.product_entitlements(user_id,product_id,order_id) select user_id,product_id,id from public.product_orders where id=v_submission.order_id on conflict(order_id) do nothing;
 else update public.product_orders set status='failed' where id=v_submission.order_id and status='pending';
 end if;
 insert into public.audit_logs(actor_id,action,resource_type,resource_id,metadata) values(v_admin,case when p_approve then 'payment.qr.approved' else 'payment.qr.rejected' end,'payment_submission',p_submission_id::text,jsonb_build_object('order_id',v_submission.order_id));
 return jsonb_build_object('submission_id',p_submission_id,'status',case when p_approve then 'approved' else 'rejected' end);
end;$$;
revoke all on function public.review_qr_payment(uuid,boolean) from public,anon;
grant execute on function public.review_qr_payment(uuid,boolean) to authenticated;
revoke all on function public.get_public_download_counts(uuid[]) from public;
grant execute on function public.get_public_download_counts(uuid[]) to anon,authenticated;
revoke all on function public.record_product_download(uuid) from public,anon;
grant execute on function public.record_product_download(uuid) to authenticated;
