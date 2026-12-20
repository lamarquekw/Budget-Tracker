import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { addExpense, deleteExpense, listExpenses, type PickedReceipt } from '@/lib/expenses-api';
import { useSession } from '@/providers/session-provider';
import type { Expense, NewExpense } from '@shared/expenses';

// The user id is part of the key, so two accounts never share cached data.
function useExpensesKey() {
  const { session } = useSession();
  return ['expenses', session?.user.id] as const;
}

export function useExpenses() {
  const queryKey = useExpensesKey();
  return useQuery({ queryKey, queryFn: listExpenses, enabled: Boolean(queryKey[1]) });
}

export function useAddExpense() {
  const queryClient = useQueryClient();
  const queryKey = useExpensesKey();
  return useMutation({
    mutationFn: ({ expense, receipt }: { expense: NewExpense; receipt: PickedReceipt | null }) => {
      const userId = queryKey[1];
      if (!userId) throw new Error("You're logged out. Log in again.");
      return addExpense(userId, expense, receipt);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();
  const queryKey = useExpensesKey();
  return useMutation({
    mutationFn: deleteExpense,
    // Remove the row straight away, and put it back if the delete fails.
    onMutate: async (expense) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Expense[]>(queryKey);
      queryClient.setQueryData<Expense[]>(queryKey, (rows) =>
        rows?.filter((row) => row.id !== expense.id),
      );
      return { previous };
    },
    onError: (_error, _expense, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}
