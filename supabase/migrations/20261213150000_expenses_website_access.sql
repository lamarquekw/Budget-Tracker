-- Let the website read, add and delete expenses.
-- There is no login yet, so these rules apply to anyone using the project's
-- publishable key. The website only uses that key on the server, never in the browser.
-- Practice project only: never put real customer data behind rules like these.

create policy "Website can read expenses" on public.expenses
  for select to anon
  using (true);

create policy "Website can add expenses" on public.expenses
  for insert to anon
  with check (true);

create policy "Website can delete expenses" on public.expenses
  for delete to anon
  using (true);
