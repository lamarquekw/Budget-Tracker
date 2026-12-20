import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

// 16px text on phones: anything smaller makes iOS zoom in when a field is tapped.
const control =
  "w-full min-w-0 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 sm:text-sm dark:border-zinc-700 dark:bg-zinc-900";

type FieldProps = { id: string; label: string; hint?: string; children: ReactNode };

export function Field({ id, label, hint, children }: FieldProps) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400"
      >
        {label} {hint && <span className="font-normal">({hint})</span>}
      </label>
      {children}
    </div>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(control, className)} {...props} />;
}

type SelectProps = ComponentProps<"select"> & {
  options: readonly string[];
  placeholder: string;
};

export function Select({ options, placeholder, className, required, ...props }: SelectProps) {
  return (
    <select className={cn(control, className)} required={required} {...props}>
      <option value="" disabled={required}>
        {placeholder}
      </option>
      {options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </select>
  );
}
