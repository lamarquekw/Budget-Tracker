import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { confirmDelete, showError } from '@/lib/dialogs';
import { getReceiptUrl } from '@/lib/expenses-api';
import { space } from '@/lib/theme';
import { formatKD, type Expense } from '@shared/expenses';

type ExpenseItemProps = { expense: Expense; onDelete: (expense: Expense) => void };

export function ExpenseItem({ expense, onDelete }: ExpenseItemProps) {
  const [opening, setOpening] = useState(false);
  const details = [
    expense.spent_on,
    expense.category,
    expense.payment_method,
    expense.notes,
  ].filter(Boolean);

  async function openReceipt(path: string) {
    setOpening(true);
    try {
      await WebBrowser.openBrowserAsync(await getReceiptUrl(path));
    } catch (error) {
      showError('Could not open the receipt', error);
    }
    setOpening(false);
  }

  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <View style={styles.main}>
          <Text variant="strong">{expense.description}</Text>
          <Text variant="small" color="textMuted">
            {details.join(' · ')}
          </Text>
        </View>
        <Text variant="strong">{formatKD(expense.amount)}</Text>
      </View>
      <View style={styles.actions}>
        {expense.receipt_path ? (
          <Button
            title="Receipt"
            variant="plain"
            loading={opening}
            accessibilityLabel={`Open receipt for ${expense.description}`}
            onPress={() => expense.receipt_path && openReceipt(expense.receipt_path)}
          />
        ) : null}
        <Button
          title="Delete"
          variant="danger"
          accessibilityLabel={`Delete ${expense.description}`}
          onPress={() => confirmDelete(expense.description, () => onDelete(expense))}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.xs, paddingBottom: space.xs },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: space.md },
  main: { flex: 1, gap: space.xs },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
});
