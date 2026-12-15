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

The website reads and writes this table through Supabase, using three rules
(`supabase/migrations/20261213150000_expenses_website_access.sql`):

- **read** all expenses
- **add** new expenses
- **delete** an expense

There is no login, so anyone who can reach the website can do these three things.
The key only lives on the server (in `.env`), never in the browser. Fine for practice,
never for real customer data.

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

These storage rules only cover the `receipts` bucket, and like the table rules they apply
to anyone who can reach the website (no login yet).
