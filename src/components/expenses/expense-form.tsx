"use client";

import { useActionState } from "react";
import { addExpense, type AddExpenseState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import {
  CATEGORIES,
  EMPTY_EXPENSE_FORM,
  PAYMENT_METHODS,
  RECEIPT_TYPES,
} from "@shared/expenses";

const initialState: AddExpenseState = { status: "idle", values: EMPTY_EXPENSE_FORM };

export function ExpenseForm() {
  const [state, action, pending] = useActionState(addExpense, initialState);
  // React clears the form after every submit. The action sends back what was
  // typed when something is wrong, so nothing has to be typed twice.
  const { values } = state;

  return (
    <form action={action} className="space-y-3">
      <Field id="description" label="What did you spend on?">
        <Input
          id="description"
          name="description"
          required
          maxLength={200}
          placeholder="Lunch at a café"
          defaultValue={values.description}
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field id="amount" label="Amount" hint="KD">
          <Input
            id="amount"
            name="amount"
            type="number"
            inputMode="decimal"
            step="0.001"
            min="0.001"
            required
            placeholder="3.500"
            defaultValue={values.amount}
          />
        </Field>
        <Field id="category" label="Category">
          <Select
            key={values.category}
            id="category"
            name="category"
            required
            options={CATEGORIES}
            placeholder="Choose…"
            defaultValue={values.category}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2">
        <Field id="spent_on" label="Date" hint="empty = today">
          <Input id="spent_on" name="spent_on" type="date" defaultValue={values.spent_on} />
        </Field>
        <Field id="payment_method" label="Paid with">
          <Select
            key={values.payment_method}
            id="payment_method"
            name="payment_method"
            options={PAYMENT_METHODS}
            placeholder="—"
            defaultValue={values.payment_method}
          />
        </Field>
      </div>

      <Field id="notes" label="Notes">
        <Input id="notes" name="notes" maxLength={500} defaultValue={values.notes} />
      </Field>

      <Field id="receipt" label="Receipt" hint="optional, image or PDF, max 5 MB">
        <input
          id="receipt"
          name="receipt"
          type="file"
          accept={Object.keys(RECEIPT_TYPES).join(",")}
          className="block w-full text-sm text-zinc-600 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-zinc-700 hover:file:bg-zinc-200 dark:text-zinc-400 dark:file:bg-zinc-800 dark:file:text-zinc-300"
        />
      </Field>

      {state.status === "error" && <Notice tone="error">{state.error}</Notice>}
      {state.status === "saved" && !pending && <Notice tone="success">Expense added.</Notice>}

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Saving…" : "Add expense"}
      </Button>
    </form>
  );
}
