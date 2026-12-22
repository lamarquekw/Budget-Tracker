# Budget Tracker — Database

My budget tracker remembers **where my money goes**: what I spent, how much, and on what.

The data lives in my Supabase project `budget-tracker`, in one table called **`expenses`**.
One row = one thing I spent money on.

## The `expenses` table

| Column | Type | Must be filled? | Why it's there |
|---|---|---|---|
| `id` | number (fills itself in) | yes, automatic | Gives every row its own unique number. |
| `created_at` | date and time (fills itself in) | yes, automatic | The moment the row was added. |
| `spent_on` | date (default: today) | yes | The day I spent the money. |
| `description` | text | yes | What I spent it on, e.g. "Lunch at a café". |
| `amount` | number, 3 decimal places | yes, must be more than 0 | How much, in Kuwaiti dinars (KD). A number, not text, so it can be added up and sorted. |
| `category` | text | yes | The group it belongs to (Food, Transport, Bills…). I filter by this. |
| `payment_method` | text | no | How I paid: cash, KNET, card. |
| `notes` | text | no | Anything extra I want to remember. |
| `receipt_path` | text | no | Where the receipt file is stored in the `receipts` bucket (empty = no receipt). |
| `user_id` | id of a Supabase Auth user (fills itself in) | set automatically on new rows | Who created the expense. Row level security uses it so each user only sees their own. |

**Security:** row level security is on. Only the rules listed under *Website access* below
let anyone read or change the table.

## My rows

These 3 rows are in the table (the same SQL is saved in `supabase/seed.sql`):

| id | spent_on | description | amount (KD) | category | payment_method | notes |
|---|---|---|---|---|---|---|
| 1 | 2026-12-11 | Phone bill | 8.000 | Bills | KNET | Monthly mobile plan |
| 2 | 2026-12-12 | Uber to the mall | 2.000 | Transport | Card | |
| 3 | 2026-12-13 | Lunch at a café | 3.500 | Food | Cash | |

## My two questions

### 1. What did I spend on Food?

```sql
select description, amount, spent_on
from expenses
where category = 'Food';
```

**Answer:** one Food expense: *Lunch at a café*, **3.500 KD**, on 2026-12-13.

### 2. What was my biggest spend?

```sql
select description, amount, category, spent_on
from expenses
order by amount desc
limit 1;
```

**Answer:** the *Phone bill*, **8.000 KD** (Bills), on 2026-12-11.

## The SQL in simple words

- **CREATE TABLE** — made the `expenses` table and its columns.
- **INSERT** — added the 3 rows.
- **SELECT** — read rows back to answer the two questions.

## Website access

Users sign up and log in with an email and password (Supabase Auth). Logged-out visitors
are sent to the login page. Row level security has three rules on `expenses`
(`supabase/migrations/20261217000000_expenses_per_user.sql`), all for logged-in users only:

| Policy | Action | Rule |
|---|---|---|
| Users can read their own expenses | SELECT | only rows where `user_id` is my id |
| Users can add their own expenses | INSERT | the new row's `user_id` must be my id (it fills itself in) |
| Users can delete their own expenses | DELETE | only rows where `user_id` is my id |

Tested in the database with two test users (then rolled back):

| Test | Result |
|---|---|
| User A adds an expense | allowed, `user_id` set to A automatically |
| User A adds an expense with user B's `user_id` (fake id) | **blocked** by row level security |
| User B lists expenses | sees 0 of A's rows |
| User B deletes A's expense | 0 rows deleted |
| Logged-out visitor lists expenses | sees 0 rows |
| Logged-out visitor adds an expense | **blocked** |
| User A deletes their own expense | allowed |

The 3 rows from day 1 were made before login existed. They now belong to the first account
that was created.

The mobile app (`mobile/`) uses the same table, login and rules. Its Supabase URL and
publishable key are built into the app, which is safe because these rules protect the data.

The earlier "anyone with the website" rules
(`20261213150000_expenses_website_access.sql`) were removed.

## Storage bucket

Supabase Storage has one bucket, **`receipts`**, for receipt photos and PDFs
(`supabase/migrations/20261215000000_receipts_bucket.sql`):

- **Private:** files can't be opened with a public link.
- **Max 5 MB** per file.
- **Allowed files:** JPEG, PNG, WebP, HEIC images and PDFs.

The website can attach one receipt to each expense
(`supabase/migrations/20261215010000_expense_receipts.sql`):

- **Upload:** the receipt is uploaded first, then the expense is saved with its `receipt_path`.
- **View:** because the bucket is private, the website makes a link that works for 1 hour.
- **Delete:** deleting an expense also deletes its receipt file.

Each user's receipts go in their own folder, named after their user id
(`<user_id>/<file>`). The storage rules only let a logged-in user upload, open and delete
files in their own folder.

## Bookings and payments (MyFatoorah)

Three more tables (`supabase/migrations/20261222000000_bookings_and_payments.sql`):

| Table | One row is | Main columns |
|---|---|---|
| `services` | something to book | `name`, `duration_minutes`, `price` (KD), `active` |
| `bookings` | one user's booking | `user_id`, `service_id`, `starts_at`, `amount` (copied from the price), `status` (`pending` or `paid`) |
| `payments` | the MyFatoorah invoice for a booking | `invoice_id`, `payment_url`, `status`, `payment_id`, `method`, `confirmed_by`, `last_error` |

**Security:** logged-in users can only read active services and their own bookings and payments.
They can't add or change them. Only the Edge Function `supabase/functions/payments` can.

### How a booking becomes paid

1. The user picks a service. The function reads the price from the database, saves a `pending`
   booking and asks MyFatoorah for a payment link.
2. The user types their card on MyFatoorah's page. This app never sees it.
3. MyFatoorah calls `/functions/v1/payments/webhook`, even if the user closed the tab.
4. The function asks MyFatoorah for the real status and marks the booking `paid` only if the
   invoice, booking, amount and currency all match.
5. When the user comes back, the website does the same check, in case the webhook is late.
   Both can happen; only the first one counts.
