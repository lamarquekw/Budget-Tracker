const block = "animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800";

export function ExpensesSkeleton() {
  return (
    <div role="status" aria-label="Loading expenses" className="space-y-6">
      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`h-20 ${block}`} />
        ))}
      </div>
      <div className={`h-64 ${block}`} />
    </div>
  );
}
