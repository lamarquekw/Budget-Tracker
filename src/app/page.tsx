import { Suspense } from "react";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { ExpensesPanel } from "@/components/expenses/expenses-panel";
import { ExpensesSkeleton } from "@/components/expenses/expenses-skeleton";
import { PageShell } from "@/components/page-shell";
import { Card, CardTitle } from "@/components/ui/card";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <PageShell
      title="Budget Tracker"
      description="Where my money goes: what I spent, how much, on what."
      current="/"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Card className="h-fit p-5 lg:sticky lg:top-6">
          <CardTitle className="mb-4">Add an expense</CardTitle>
          <ExpenseForm />
        </Card>

        <Suspense fallback={<ExpensesSkeleton />}>
          <ExpensesPanel searchParams={searchParams} />
        </Suspense>
      </div>
    </PageShell>
  );
}
