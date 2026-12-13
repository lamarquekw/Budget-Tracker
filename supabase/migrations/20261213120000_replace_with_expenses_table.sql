-- Replace the first four-table design with one simple table: expenses.
-- The old tables were empty when this ran, so no data was lost.

drop view if exists public.account_balances;
drop table if exists public.budgets;
drop table if exists public.transactions;
drop table if exists public.categories;
drop table if exists public.accounts;
drop function if exists public.set_updated_at();

-- One row = one thing I spent money on.
create table public.expenses (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  spent_on date not null default current_date,
  description text not null,
  amount numeric(10, 3) not null check (amount > 0),
  category text not null,
  payment_method text,
  notes text
);

comment on table public.expenses is 'One row for each thing I spent money on.';
comment on column public.expenses.amount is 'Amount in Kuwaiti dinars (KD), 3 decimal places.';

-- Row level security on: nobody can read or change rows through the public API
-- until we add a rule for it (when the website joins later this week).
alter table public.expenses enable row level security;
