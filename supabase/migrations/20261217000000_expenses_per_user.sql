-- Each expense now belongs to the logged-in user who created it, and row level
-- security only lets users read, add and delete their own expenses and receipts.

-- 1. Who created the row. Fills itself in with the logged-in user's id.
--    Left nullable for now so the 3 older rows (made before login existed) are
--    kept; rows with no user_id are invisible to everyone through the website.
alter table public.expenses
  add column user_id uuid default auth.uid() references auth.users (id) on delete cascade;

comment on column public.expenses.user_id is 'Supabase Auth id of the user who created the expense.';

create index expenses_user_id_idx on public.expenses (user_id);

-- 2. Remove the old "anyone with the website" rules.
drop policy if exists "Website can read expenses" on public.expenses;
drop policy if exists "Website can add expenses" on public.expenses;
drop policy if exists "Website can delete expenses" on public.expenses;

-- 3. New rules: logged-in users only, and only their own rows.
alter table public.expenses enable row level security;

create policy "Users can read their own expenses" on public.expenses
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can add their own expenses" on public.expenses
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own expenses" on public.expenses
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 4. Receipts: each user has their own folder (named after their user id)
--    in the receipts bucket, and can only use files in that folder.
drop policy if exists "Website can upload receipts" on storage.objects;
drop policy if exists "Website can read receipts" on storage.objects;
drop policy if exists "Website can delete receipts" on storage.objects;

create policy "Users can upload their own receipts" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'receipts'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can read their own receipts" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'receipts'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can delete their own receipts" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'receipts'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
