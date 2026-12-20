import Link from "next/link";
import { cn } from "@/lib/cn";

type CategoryFilterProps = { categories: string[]; selected?: string };

export function CategoryFilter({ categories, selected }: CategoryFilterProps) {
  const options = [
    { label: "All", href: "/", active: !selected },
    ...categories.map((name) => ({
      label: name,
      href: `/?category=${encodeURIComponent(name)}`,
      active: selected === name,
    })),
  ];

  return (
    <nav aria-label="Filter by category" className="flex flex-wrap gap-2">
      {options.map(({ label, href, active }) => (
        <Link
          key={href}
          href={href}
          scroll={false}
          aria-current={active ? "page" : undefined}
          className={cn(
            "rounded-full px-3 py-1.5 text-xs font-medium",
            active
              ? "bg-emerald-700 text-white"
              : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
