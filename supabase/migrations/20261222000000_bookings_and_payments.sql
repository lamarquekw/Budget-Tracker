-- Bookings paid through MyFatoorah.
-- Users can only READ their bookings and payments. Creating them and marking them
-- paid is done by the "payments" Edge Function, so nobody can mark their own booking paid.

create table public.services (
  id bigint generated always as identity primary key,
  name text not null unique,
  description text not null default '',
  duration_minutes integer not null check (duration_minutes > 0),
  price numeric(10, 3) not null check (price > 0),
  active boolean not null default true
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  service_id bigint not null references public.services (id),
  starts_at timestamptz not null,
  -- Copied from the service when booking, so later price changes don't affect it.
  amount numeric(10, 3) not null check (amount > 0),
  currency text not null default 'KWD',
  status text not null default 'pending' check (status in ('pending', 'paid')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings (id) on delete cascade,
  invoice_id text not null unique,
  payment_url text not null,
  status text not null default 'pending' check (status in ('pending', 'paid')),
  -- Filled in once MyFatoorah confirms the payment.
  payment_id text,
  method text,
  confirmed_by text check (confirmed_by in ('webhook', 'return')),
  last_error text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index bookings_user_id_idx on public.bookings (user_id, created_at desc);
create index bookings_service_id_idx on public.bookings (service_id);

alter table public.services enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;

create policy "Logged-in users can see active services" on public.services
  for select to authenticated using (active);

create policy "Users can read their own bookings" on public.bookings
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Users can read their own payments" on public.payments
  for select to authenticated using (
    exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.user_id = (select auth.uid())
    )
  );

grant select on public.services, public.bookings, public.payments to authenticated;
grant select, insert, update, delete on public.services, public.bookings, public.payments to service_role;

-- Marks a payment and its booking paid together. Safe to run twice: the webhook and
-- the customer's return can both report the same payment, and only the first counts.
create function public.mark_booking_paid(
  p_invoice_id text, p_payment_id text, p_method text, p_confirmed_by text
) returns void
language plpgsql
set search_path = ''
as $$
declare
  v_booking_id uuid;
begin
  update public.payments
  set status = 'paid', payment_id = p_payment_id, method = p_method,
      confirmed_by = p_confirmed_by, last_error = null, paid_at = now()
  where invoice_id = p_invoice_id and status <> 'paid'
  returning booking_id into v_booking_id;

  update public.bookings set status = 'paid', paid_at = now() where id = v_booking_id;
end;
$$;

revoke execute on function public.mark_booking_paid(text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.mark_booking_paid(text, text, text, text) to service_role;

-- Sample services. Change the names and prices to your own.
insert into public.services (name, description, duration_minutes, price) values
  ('Budget check-up', 'A quick look at your spending and where to save.', 30, 5.000),
  ('Full budget plan', 'Build a monthly plan together, step by step.', 60, 12.500);
