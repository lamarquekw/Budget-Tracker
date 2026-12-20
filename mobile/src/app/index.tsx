import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ExpenseItem } from '@/components/expenses/expense-item';
import { CategoryBreakdown, SummaryStats } from '@/components/expenses/summary';
import { Button } from '@/components/ui/button';
import { ChipGroup } from '@/components/ui/chip-group';
import { Notice } from '@/components/ui/notice';
import { Text } from '@/components/ui/text';
import { useDeleteExpense, useExpenses } from '@/hooks/use-expenses';
import { showError } from '@/lib/dialogs';
import { supabase } from '@/lib/supabase';
import { MAX_CONTENT_WIDTH, space, useTheme } from '@/lib/theme';
import { useSession } from '@/providers/session-provider';
import { summarizeExpenses, type Expense } from '@shared/expenses';

const ALL = 'All';

export default function ExpensesScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { session } = useSession();
  const { data, error, isPending, isFetching, refetch } = useExpenses();
  const { mutate: remove } = useDeleteExpense();
  const [filter, setFilter] = useState(ALL);
  const [refreshing, setRefreshing] = useState(false);

  // Fall back to All when the last expense in the chosen category is deleted.
  const selected = data?.some((e) => e.category === filter) ? filter : undefined;
  const summary = useMemo(() => summarizeExpenses(data ?? [], selected), [data, selected]);

  async function pullToRefresh() {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }

  async function logOut() {
    const { error: problem } = await supabase.auth.signOut({ scope: 'local' });
    if (problem) showError('Could not log out', problem);
  }

  const deleteRow = (expense: Expense) =>
    remove(expense, { onError: (problem) => showError('Could not delete', problem) });

  const header = (
    <View style={styles.section}>
      <View style={styles.top}>
        <View style={styles.titles}>
          <Text variant="title" accessibilityRole="header">
            Budget Tracker
          </Text>
          <Text variant="small" color="textMuted" numberOfLines={1}>
            {session?.user.email}
          </Text>
        </View>
        <Button title="Log out" variant="secondary" onPress={logOut} />
      </View>
      <Button title="Add an expense" onPress={() => router.push('/add')} />

      {error ? (
        <View style={styles.section}>
          <Notice tone="error">{`Your expenses didn't load: ${error.message}`}</Notice>
          <Button
            title="Try again"
            variant="secondary"
            loading={isFetching}
            onPress={() => refetch()}
          />
        </View>
      ) : null}

      {data ? (
        <>
          <SummaryStats summary={summary} selected={selected} />
          <CategoryBreakdown categories={summary.categories} />
          {data.length > 0 ? (
            <ChipGroup
              label="Filter by category"
              showLabel={false}
              options={[ALL, ...summary.categories.map((c) => c.name)]}
              value={selected ?? ALL}
              onChange={setFilter}
            />
          ) : null}
        </>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      <FlatList
        data={summary.shown}
        keyExtractor={(expense) => String(expense.id)}
        renderItem={({ item }) => <ExpenseItem expense={item} onDelete={deleteRow} />}
        ListHeaderComponent={header}
        ListEmptyComponent={
          isPending ? (
            <ActivityIndicator accessibilityLabel="Loading expenses" color={theme.textMuted} />
          ) : data ? (
            <Text color="textMuted" style={styles.empty}>
              No expenses yet. Add your first one.
            </Text>
          ) : undefined
        }
        contentContainerStyle={styles.content}
        refreshing={refreshing}
        onRefresh={pullToRefresh}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    padding: space.lg,
    gap: space.md,
  },
  section: { gap: space.lg },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  titles: { flex: 1 },
  empty: { textAlign: 'center', padding: space.xl },
});
