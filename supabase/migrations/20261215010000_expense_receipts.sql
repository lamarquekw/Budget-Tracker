-- Let each expense have one receipt file in the private "receipts" bucket.

-- Where the receipt is stored inside the bucket (empty = no receipt).
alter table public.expenses add column receipt_path text;

comment on column public.expenses.receipt_path is 'Path of the receipt file in the receipts storage bucket.';

-- Storage rules, only for the receipts bucket: upload, read (for short-lived
-- signed links) and delete. Same as the table: no login yet, practice data only.
create policy "Website can upload receipts" on storage.objects
  for insert to anon
  with check (bucket_id = 'receipts');

create policy "Website can read receipts" on storage.objects
  for select to anon
  using (bucket_id = 'receipts');

create policy "Website can delete receipts" on storage.objects
  for delete to anon
  using (bucket_id = 'receipts');
