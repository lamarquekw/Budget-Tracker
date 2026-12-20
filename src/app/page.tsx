import { Suspense } from "react";
import { AccountMenu } from "@/components/auth/account-menu";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { ExpensesPanel } from "@/components/expenses/expenses-panel";
import { ExpensesSkeleton } from "@/components/expenses/expenses-skeleton";
import { Card, CardTitle } from "@/components/ui/card";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <div className="flex-1 bg-zinc-50 dark:bg-black">
      <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Budget Tracker</h1>
            <p className="mt-1 text-zinc-600 dark:text-zinc-400">
              Where my money goes: what I spent, how much, on what.
            </p>
          </div>
          <Suspense fallback={<div className="h-9 w-48" />}>
            <AccountMenu />
          </Suspense>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
          <Card className="h-fit p-5 lg:sticky lg:top-6">
            <CardTitle className="mb-4">Add an expense</CardTitle>
            <ExpenseForm />
          </Card>

          <Suspense fallback={<ExpensesSkeleton />}>
            <ExpensesPanel searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
