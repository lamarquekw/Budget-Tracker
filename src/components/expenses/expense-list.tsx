import { Card, CardTitle } from "@/components/ui/card";
import type { CategoryTotal, Expense } from "@shared/expenses";
import { CategoryFilter } from "./category-filter";
import { ExpenseItem } from "./expense-item";

type ExpenseListProps = {
  expenses: Expense[];
  categories: CategoryTotal[];
  selected?: string;
  receiptUrls: Map<string, string>;
};

export function ExpenseList({ expenses, categories, selected, receiptUrls }: ExpenseListProps) {
  return (
    <Card>
      <div className="flex flex-col gap-3 border-b border-zinc-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <CardTitle>Expenses</CardTitle>
        <CategoryFilter categories={categories.map((c) => c.name)} selected={selected} />
      </div>

      {expenses.length === 0 ? (
        <p className="p-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
          {selected ? `No ${selected} expenses.` : "No expenses yet. Add your first one."}
        </p>
      ) : (
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {expenses.map((expense) => (
            <ExpenseItem
              key={expense.id}
              expense={expense}
              receiptUrl={
                expense.receipt_path ? receiptUrls.get(expense.receipt_path) : undefined
              }
            />
          ))}
        </ul>
      )}
    </Card>
  );
}
