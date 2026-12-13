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

**Security:** row level security is on. Nobody can read or change the table through the
public website key until we add a rule for it, later this week when the website joins.
