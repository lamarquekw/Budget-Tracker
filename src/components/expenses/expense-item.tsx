import { formatKD, type Expense } from "@shared/expenses";
import { DeleteExpenseButton } from "./delete-expense-button";

export function ExpenseItem({ expense, receiptUrl }: { expense: Expense; receiptUrl?: string }) {
  const details = [
    expense.spent_on,
    expense.category,
    expense.payment_method,
    expense.notes,
  ].filter(Boolean);

  return (
    <li className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:gap-4">
      <div className="flex min-w-0 flex-1 items-start justify-between gap-3 sm:items-center">
        <div className="min-w-0">
          <p className="break-words font-medium">{expense.description}</p>
          <p className="break-words text-xs text-zinc-600 dark:text-zinc-400">
            {details.join(" · ")}
          </p>
        </div>
        <span className="whitespace-nowrap font-semibold tabular-nums">
          {formatKD(expense.amount)}
        </span>
      </div>
      <div className="flex items-center justify-end gap-1">
        {receiptUrl && (
          <a
            href={receiptUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open receipt for ${expense.description}`}
            className="rounded-lg px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950"
          >
            Receipt
          </a>
        )}
        <DeleteExpenseButton id={expense.id} description={expense.description} />
      </div>
    </li>
  );
}
