-- A storage bucket for receipt photos and PDFs.
-- Private: files can't be opened by a public link. Max 5 MB per file,
-- images and PDFs only. No access rules yet, so only the Supabase dashboard
-- (and the connector) can use it until the website gets a receipt upload.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'receipts',
  'receipts',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf']
)
on conflict (id) do nothing;
