import { Card } from "@/components/ui/card";
import { formatKD, type ExpenseSummary } from "@shared/expenses";

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card className="min-w-0 p-4">
      <p className="text-xs text-zinc-600 dark:text-zinc-400">{label}</p>
      <p className="mt-1 text-xl font-bold tabular-nums">{value}</p>
      {hint && <p className="truncate text-xs text-zinc-600 dark:text-zinc-400">{hint}</p>}
    </Card>
  );
}

type SummaryStatsProps = { summary: ExpenseSummary; selected?: string };

export function SummaryStats({ summary, selected }: SummaryStatsProps) {
  const { total, shown, biggest } = summary;
  return (
    <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-3">
      <Stat label={selected ? `Spent on ${selected}` : "Total spent"} value={formatKD(total)} />
      <Stat label="Expenses" value={String(shown.length)} />
      <Stat
        label="Biggest spend"
        value={biggest ? formatKD(biggest.amount) : "—"}
        hint={biggest?.description}
      />
    </div>
  );
}
