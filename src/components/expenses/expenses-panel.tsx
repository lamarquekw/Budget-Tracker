import { getReceiptUrls, listExpenses } from "@/lib/data/expenses";
import { summarizeExpenses } from "@shared/expenses";
import { CategoryBreakdown } from "./category-breakdown";
import { ExpenseList } from "./expense-list";
import { SummaryStats } from "./summary-stats";

type ExpensesPanelProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Loads the data once and hands it to the display components.
export async function ExpensesPanel({ searchParams }: ExpensesPanelProps) {
  const { category } = await searchParams;
  const selected = typeof category === "string" ? category : undefined;

  const summary = summarizeExpenses(await listExpenses(), selected);
  const receiptUrls = await getReceiptUrls(summary.shown);

  return (
    <div className="min-w-0 space-y-6">
      <SummaryStats summary={summary} selected={selected} />
      <CategoryBreakdown categories={summary.categories} />
      <ExpenseList
        expenses={summary.shown}
        categories={summary.categories}
        selected={selected}
        receiptUrls={receiptUrls}
      />
    </div>
  );
}
