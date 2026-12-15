"use client";

import { useActionState, useEffect, useRef } from "react";
import { addExpense, type FormState } from "./actions";
import { CATEGORIES, PAYMENT_METHODS } from "@/lib/supabase";

const field =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 dark:border-zinc-700 dark:bg-zinc-900";
const label = "mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400";

export function ExpenseForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(
    addExpense,
    {},
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="space-y-3">
      <div>
        <label htmlFor="description" className={label}>
          What did you spend on?
        </label>
        <input
          id="description"
          name="description"
          required
          maxLength={200}
          placeholder="Lunch at a café"
          className={field}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="amount" className={label}>
            Amount (KD)
          </label>
          <input
            id="amount"
            name="amount"
            type="number"
            inputMode="decimal"
            step="0.001"
            min="0.001"
            required
            placeholder="3.500"
            className={field}
          />
        </div>
        <div>
          <label htmlFor="category" className={label}>
            Category
          </label>
          <select id="category" name="category" required className={field} defaultValue="">
            <option value="" disabled>
              Choose…
            </option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="spent_on" className={label}>
            Date <span className="font-normal">(empty = today)</span>
          </label>
          <input id="spent_on" name="spent_on" type="date" className={field} />
        </div>
        <div>
          <label htmlFor="payment_method" className={label}>
            Paid with
          </label>
          <select id="payment_method" name="payment_method" className={field} defaultValue="">
            <option value="">—</option>
            {PAYMENT_METHODS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="notes" className={label}>
          Notes
        </label>
        <input id="notes" name="notes" maxLength={500} className={field} />
      </div>

      <div>
        <label htmlFor="receipt" className={label}>
          Receipt <span className="font-normal">(optional · image or PDF, max 5 MB)</span>
        </label>
        <input
          id="receipt"
          name="receipt"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
          className="block w-full text-sm text-zinc-600 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-zinc-700 hover:file:bg-zinc-200 dark:text-zinc-400 dark:file:bg-zinc-800 dark:file:text-zinc-300"
        />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
      >
        {pending ? "Saving…" : "Add expense"}
      </button>
    </form>
  );
}
