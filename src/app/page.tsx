import { Suspense } from "react";
import Link from "next/link";
import { ExpenseForm } from "./expense-form";
import { deleteExpense } from "./actions";
import { logOut } from "./auth-actions";
import {
  getCurrentUser,
  getSupabase,
  formatKD,
  RECEIPTS_BUCKET,
  type Expense,
} from "@/lib/supabase";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <div className="flex-1 bg-zinc-50 dark:bg-black">
      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Budget Tracker</h1>
            <p className="mt-1 text-zinc-600 dark:text-zinc-400">
              Where my money goes: what I spent, how much, on what.
            </p>
          </div>
          <Suspense fallback={<div className="h-9 w-48" />}>
            <AccountMenu />
          </Suspense>
        </header>

        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <section className="h-fit rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="mb-4 text-lg font-semibold">Add an expense</h2>
            <ExpenseForm />
          </section>

          <Suspense fallback={<ExpensesSkeleton />}>
            <Expenses searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

async function AccountMenu() {
  const user = await getCurrentUser();
  if (!user) return null;
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="text-zinc-600 dark:text-zinc-400">{user.email}</span>
      <form action={logOut}>
        <button
          type="submit"
          className="rounded-lg border border-zinc-300 px-3 py-1.5 font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
        >
          Log out
        </button>
      </form>
    </div>
  );
}

async function Expenses({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  const params = await searchParams;
  const selected =
    typeof params.category === "string" ? params.category : undefined;

  // Acts as the logged-in user: row level security only returns their rows.
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("expenses")
    .select("*")
    .order("spent_on", { ascending: false })
    .order("id", { ascending: false });

  if (error) {
    return (
      <section className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
        Could not load expenses: {error.message}
      </section>
    );
  }

  const all = (data ?? []) as Expense[];
  const shown = selected ? all.filter((e) => e.category === selected) : all;

  // The bucket is private, so make short-lived (1 hour) links to each receipt.
  const receiptPaths = shown
    .map((e) => e.receipt_path)
    .filter((p): p is string => Boolean(p));
  const receiptLinks = new Map<string, string>();
  if (receiptPaths.length > 0) {
    const { data: signed } = await supabase.storage
      .from(RECEIPTS_BUCKET)
      .createSignedUrls(receiptPaths, 60 * 60);
    for (const s of signed ?? []) {
      if (s.path && s.signedUrl) receiptLinks.set(s.path, s.signedUrl);
    }
  }

  const total = shown.reduce((sum, e) => sum + Number(e.amount), 0);
  const biggest = shown.reduce<Expense | null>(
    (max, e) => (!max || Number(e.amount) > Number(max.amount) ? e : max),
    null,
  );

  const byCategory = new Map<string, number>();
  for (const e of all) {
    byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + Number(e.amount));
  }
  const categories = [...byCategory.entries()].sort((a, b) => b[1] - a[1]);
  const maxCategory = categories[0]?.[1] ?? 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        <Stat label={selected ? `Spent on ${selected}` : "Total spent"} value={formatKD(total)} />
        <Stat label="Expenses" value={String(shown.length)} />
        <Stat
          label="Biggest spend"
          value={biggest ? formatKD(biggest.amount) : "—"}
          hint={biggest?.description}
        />
      </div>

      {categories.length > 0 && (
        <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="mb-3 text-lg font-semibold">By category</h2>
          <ul className="space-y-2">
            {categories.map(([name, amount]) => (
              <li key={name} className="grid grid-cols-[100px_1fr_90px] items-center gap-3 text-sm">
                <span className="truncate">{name}</span>
                <span className="h-2 rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <span
                    className="block h-2 rounded-full bg-emerald-600"
                    style={{ width: `${(amount / maxCategory) * 100}%` }}
                  />
                </span>
                <span className="text-right tabular-nums">{formatKD(amount)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 p-4 dark:border-zinc-800">
          <h2 className="mr-auto text-lg font-semibold">Expenses</h2>
          <FilterLink href="/" active={!selected}>
            All
          </FilterLink>
          {categories.map(([name]) => (
            <FilterLink
              key={name}
              href={`/?category=${encodeURIComponent(name)}`}
              active={selected === name}
            >
              {name}
            </FilterLink>
          ))}
        </div>

        {shown.length === 0 ? (
          <p className="p-6 text-center text-sm text-zinc-500">
            No expenses yet. Add your first one.
          </p>
        ) : (
          <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {shown.map((e) => (
              <li key={e.id} className="flex items-center gap-4 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{e.description}</p>
                  <p className="text-xs text-zinc-500">
                    {e.spent_on} · {e.category}
                    {e.payment_method ? ` · ${e.payment_method}` : ""}
                    {e.notes ? ` · ${e.notes}` : ""}
                  </p>
                </div>
                {e.receipt_path && receiptLinks.has(e.receipt_path) && (
                  <a
                    href={receiptLinks.get(e.receipt_path)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300"
                  >
                    Receipt
                  </a>
                )}
                <span className="font-semibold tabular-nums">{formatKD(e.amount)}</span>
                <form action={deleteExpense}>
                  <input type="hidden" name="id" value={e.id} />
                  <button
                    type="submit"
                    aria-label={`Delete ${e.description}`}
                    className="rounded-md px-2 py-1 text-xs text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
                  >
                    Delete
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1 text-xl font-bold tabular-nums">{value}</p>
      {hint && <p className="truncate text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}

function FilterLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full px-3 py-1 text-xs font-medium ${
        active
          ? "bg-emerald-600 text-white"
          : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300"
      }`}
    >
      {children}
    </Link>
  );
}

function ExpensesSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
    </div>
  );
}
