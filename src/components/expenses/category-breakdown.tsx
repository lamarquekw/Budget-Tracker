import { Card, CardTitle } from "@/components/ui/card";
import { formatKD, type CategoryTotal } from "@shared/expenses";

export function CategoryBreakdown({ categories }: { categories: CategoryTotal[] }) {
  if (categories.length === 0) return null;

  return (
    <Card className="p-5">
      <CardTitle className="mb-3">By category</CardTitle>
      <ul className="space-y-3">
        {categories.map(({ name, amount, share }) => (
          <li key={name} className="text-sm">
            <div className="mb-1 flex justify-between gap-3">
              <span className="truncate">{name}</span>
              <span className="whitespace-nowrap tabular-nums">{formatKD(amount)}</span>
            </div>
            <div className="h-2 rounded-full bg-zinc-100 dark:bg-zinc-800">
              <div
                className="h-2 rounded-full bg-emerald-600"
                style={{ width: `${share * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
