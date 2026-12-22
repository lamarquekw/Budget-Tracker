import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { AccountMenu } from "@/components/auth/account-menu";
import { cn } from "@/lib/cn";

const PAGES = [
  { href: "/", label: "Expenses" },
  { href: "/bookings", label: "Bookings" },
] as const;

type PageShellProps = {
  title: string;
  description: string;
  current: (typeof PAGES)[number]["href"];
  children: ReactNode;
};

// The header, navigation and page width shared by every logged-in page.
export function PageShell({ title, description, current, children }: PageShellProps) {
  return (
    <div className="flex-1 bg-zinc-50 dark:bg-black">
      <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
            <p className="mt-1 text-zinc-600 dark:text-zinc-400">{description}</p>
            <nav aria-label="Pages" className="mt-3 flex gap-4 text-sm">
              {PAGES.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={href === current ? "page" : undefined}
                  className={cn(
                    "py-1 font-medium",
                    href === current
                      ? "text-emerald-700 underline underline-offset-4 dark:text-emerald-400"
                      : "text-zinc-600 hover:underline dark:text-zinc-400",
                  )}
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>
          <Suspense fallback={<div className="h-9 w-48" />}>
            <AccountMenu />
          </Suspense>
        </header>
        {children}
      </main>
    </div>
  );
}
