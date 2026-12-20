import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Notice({ tone, children }: { tone: "error" | "success"; children: ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "text-sm",
        tone === "error"
          ? "text-red-600 dark:text-red-400"
          : "text-emerald-700 dark:text-emerald-400",
      )}
    >
      {children}
    </p>
  );
}
