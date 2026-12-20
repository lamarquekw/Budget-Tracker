# Budget Tracker

Where my money goes: what I spent, how much, on what.

Two apps, one account and one set of data:

- **Website**: Next.js, in the main folder
- **Mobile app**: React Native with Expo, in [`mobile/`](mobile)

Both use the same Supabase project. See [DATABASE.md](DATABASE.md) for the table and its security rules.

## Run the website

1. Copy `.env.example` to `.env` and fill in your Supabase project URL and publishable key.
2. Run `npm install`, then `npm run dev`.
3. Open http://localhost:3000

## Run the mobile app

1. Copy `mobile/.env.example` to `mobile/.env` and fill in the same two values.
2. In the `mobile` folder, run `npm install`, then `npm start`.
3. Scan the QR code with the Expo Go app on your phone, or press `w` to open it in a browser.

Expo Go has to support the Expo SDK version in `mobile/package.json`.

## What it does

- Sign up, log in and log out (email and password); each user only sees their own expenses
- Add an expense (description, amount in KD, category, date, payment method, notes)
- See the total, the number of expenses and the biggest spend
- See spending by category, and filter the list by category
- Attach a receipt (image or PDF, max 5 MB) and open it from the list
- Delete an expense (and its receipt)

## Where things go

| Folder | What's in it |
|---|---|
| `shared/` | Categories, validation, totals and money formatting, used by both apps |
| `src/app/` | Website pages and server actions |
| `src/components/ui/` | Website building blocks: button, card, field, notice |
| `src/components/expenses/`, `auth/` | Website features made from those blocks |
| `src/lib/` | Supabase connection and data loading for the website |
| `mobile/src/app/` | Mobile screens |
| `mobile/src/components/` | Mobile building blocks and features |
| `mobile/src/hooks/`, `providers/` | Mobile state: expenses (TanStack Query) and login session |
| `supabase/migrations/` | Every database change, in order |

To add a category or change a rule, edit `shared/expenses.ts` once and both apps follow.

## Check your changes

Run these in the main folder, and again in `mobile/`:

- `npm run lint`
- `npm run build` (website) or `npm run typecheck` (mobile)
