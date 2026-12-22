# Budget Tracker

Where my money goes: what I spent, how much, on what.

Two apps, one account and one set of data:

- **Website**: Next.js, in the main folder
- **Mobile app**: React Native with Expo, in [`mobile/`](mobile)

Both use the same Supabase project. See [DATABASE.md](DATABASE.md) for the table and its security rules.

Live website: https://budget-tracker-tawny-nine.vercel.app (Vercel project `budget-tracker`)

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
- Book a session and pay for it through MyFatoorah (website only)

## Deploy the website

The Vercel project has `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` set for production.
It isn't connected to GitHub, so a push doesn't deploy by itself. Run `npx vercel --prod`.

## Payments

Payments run in MyFatoorah's **test mode**: no real money moves. It uses the public test key from
[their docs](https://docs.myfatoorah.com/docs/test-token), so there is nothing to set up. Pay with one of
their [test cards](https://docs.myfatoorah.com/docs/test-cards). [DATABASE.md](DATABASE.md) explains the flow.

The code is one Supabase Edge Function, `supabase/functions/payments`. To deploy a change:

```
npx supabase functions deploy payments --no-verify-jwt --project-ref <your project ref>
```

These are Edge Function secrets, set in the Supabase dashboard, never in this repo:

| Secret | Needed | What it is |
|---|---|---|
| `SITE_URL` | if the website moves | Where users return after paying (default: the live website, also when you pay from localhost) |
| `MYFATOORAH_API_URL` | to go live | The live API address for your country |
| `MYFATOORAH_API_KEY` | to go live | Your own live key |
| `MYFATOORAH_WEBHOOK_SECRET` | to go live | The webhook secret key from your MyFatoorah portal; turns on the signature check |

With a live address, the function refuses to run without its own key and webhook secret.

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
| `supabase/functions/payments/` | Creates MyFatoorah payments and receives the webhook |

To add a category or change a rule, edit `shared/expenses.ts` once and both apps follow.

## Check your changes

Run these in the main folder, and again in `mobile/`:

- `npm run lint`
- `npm run build` (website) or `npm run typecheck` (mobile)
