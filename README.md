# Budget Tracker

Where my money goes: what I spent, how much, on what.

A Next.js web app that reads and writes the `expenses` table in Supabase.
See [DATABASE.md](DATABASE.md) for the table.

## Run it

1. Copy `.env.example` to `.env` and fill in your Supabase project URL and publishable key.
2. Install and start:

   ```
   npm install
   npm run dev
   ```

3. Open http://localhost:3000

## What it does

- Sign up, log in and log out (email and password); each user only sees their own expenses
- Add an expense (description, amount in KD, category, date, payment method, notes)
- See the total, the number of expenses and the biggest spend
- See spending by category, and filter the list by category
- Attach a receipt (image or PDF, max 5 MB) and open it from the list
- Delete an expense (and its receipt)
