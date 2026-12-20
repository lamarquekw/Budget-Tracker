import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { ChipGroup } from '@/components/ui/chip-group';
import { FormScreen } from '@/components/ui/form-screen';
import { Notice } from '@/components/ui/notice';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { useAddExpense } from '@/hooks/use-expenses';
import type { PickedReceipt } from '@/lib/expenses-api';
import {
  CATEGORIES,
  checkReceipt,
  EMPTY_EXPENSE_FORM,
  parseExpense,
  PAYMENT_METHODS,
  RECEIPT_TYPES,
  type ExpenseFormValues,
} from '@shared/expenses';

// Today on this phone, not in UTC.
function today() {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function ExpenseForm({ onSaved }: { onSaved: () => void }) {
  const addExpense = useAddExpense();
  const [values, setValues] = useState<ExpenseFormValues>(() => ({
    ...EMPTY_EXPENSE_FORM,
    spent_on: today(),
  }));
  const [receipt, setReceipt] = useState<PickedReceipt | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const set = (name: keyof ExpenseFormValues) => (value: string) =>
    setValues((current) => ({ ...current, [name]: value }));

  async function pickReceipt() {
    const result = await DocumentPicker.getDocumentAsync({ type: Object.keys(RECEIPT_TYPES) });
    if (result.canceled) return;
    const { uri, name, mimeType = '', size = 0 } = result.assets[0];
    const error = checkReceipt({ type: mimeType, size });
    setProblem(error);
    if (!error) setReceipt({ uri, name, type: mimeType });
  }

  function save() {
    const parsed = parseExpense(values);
    setProblem(parsed.ok ? null : parsed.error);
    if (parsed.ok) addExpense.mutate({ expense: parsed.expense, receipt }, { onSuccess: onSaved });
  }

  const error = problem ?? addExpense.error?.message;

  return (
    <FormScreen hasHeader>
      <TextField
        label="What did you spend on?"
        value={values.description}
        onChangeText={set('description')}
        placeholder="Lunch at a café"
        maxLength={200}
      />
      <TextField
        label="Amount (KD)"
        value={values.amount}
        onChangeText={set('amount')}
        placeholder="3.500"
        keyboardType="decimal-pad"
      />
      <ChipGroup
        label="Category"
        options={CATEGORIES}
        value={values.category}
        onChange={set('category')}
      />
      <TextField
        label="Date (year-month-day)"
        value={values.spent_on}
        onChangeText={set('spent_on')}
        placeholder="2026-12-20"
        keyboardType="numbers-and-punctuation"
        maxLength={10}
      />
      <ChipGroup
        label="Paid with (optional)"
        options={PAYMENT_METHODS}
        value={values.payment_method}
        onChange={(method) => set('payment_method')(method === values.payment_method ? '' : method)}
      />
      <TextField
        label="Notes (optional)"
        value={values.notes}
        onChangeText={set('notes')}
        maxLength={500}
      />
      {receipt ? <Text variant="small">Receipt: {receipt.name}</Text> : null}
      <Button
        title={receipt ? 'Remove receipt' : 'Attach receipt (optional)'}
        variant="secondary"
        onPress={receipt ? () => setReceipt(null) : pickReceipt}
      />
      {error ? <Notice tone="error">{error}</Notice> : null}
      <Button title="Add expense" onPress={save} loading={addExpense.isPending} />
    </FormScreen>
  );
}
