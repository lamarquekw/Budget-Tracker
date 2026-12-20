import { useRouter } from 'expo-router';

import { ExpenseForm } from '@/components/expenses/expense-form';

export default function AddExpenseScreen() {
  const router = useRouter();
  return (
    <ExpenseForm onSaved={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );
}
