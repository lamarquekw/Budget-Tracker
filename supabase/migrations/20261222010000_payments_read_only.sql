-- Supabase gives website users write permission on new tables by default. Row level
-- security already blocks those writes; this removes the permission as well.
revoke all on public.services, public.bookings, public.payments from anon, authenticated;
grant select on public.services, public.bookings, public.payments to authenticated;
