"use client";

import { useActionState } from "react";
import { deleteExpense, type DeleteExpenseState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";

const initialState: DeleteExpenseState = {};

export function DeleteExpenseButton({ id, description }: { id: number; description: string }) {
  const [state, action, pending] = useActionState(deleteExpense, initialState);

  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(`Delete "${description}"?`)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Button
        type="submit"
        variant="danger"
        disabled={pending}
        aria-label={`Delete ${description}`}
      >
        {pending ? "Deleting…" : "Delete"}
      </Button>
      {state.error && <Notice tone="error">{state.error}</Notice>}
    </form>
  );
}
