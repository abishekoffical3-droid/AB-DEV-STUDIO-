alter table public.contact_inquiries add column if not exists user_id uuid references auth.users(id) on delete set null;
create index if not exists contact_inquiries_user_created_idx on public.contact_inquiries(user_id,created_at desc);
drop policy if exists "Public can submit contact inquiries" on public.contact_inquiries;
create policy "Signed-in users can submit contact inquiries" on public.contact_inquiries for insert to authenticated
with check (user_id=(select auth.uid()) and status='new' and char_length(name) between 2 and 100 and char_length(email)<=254 and char_length(message) between 20 and 5000);
grant insert on public.contact_inquiries to authenticated;
revoke insert on public.contact_inquiries from anon;
