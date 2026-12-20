import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { radius, space, useTheme } from '@/lib/theme';
import { formatKD, type CategoryTotal, type ExpenseSummary } from '@shared/expenses';

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card style={styles.stat}>
      <Text variant="small" color="textMuted">
        {label}
      </Text>
      <Text variant="stat">{value}</Text>
      {hint ? (
        <Text variant="small" color="textMuted" numberOfLines={1}>
          {hint}
        </Text>
      ) : null}
    </Card>
  );
}

export function SummaryStats({ summary, selected }: { summary: ExpenseSummary; selected?: string }) {
  const { total, shown, biggest } = summary;
  return (
    <View style={styles.stats}>
      <Stat label={selected ? `Spent on ${selected}` : 'Total spent'} value={formatKD(total)} />
      <Stat label="Expenses" value={String(shown.length)} />
      <Stat
        label="Biggest spend"
        value={biggest ? formatKD(biggest.amount) : '—'}
        hint={biggest?.description}
      />
    </View>
  );
}

export function CategoryBreakdown({ categories }: { categories: CategoryTotal[] }) {
  const theme = useTheme();
  if (categories.length === 0) return null;
  return (
    <Card>
      <Text variant="heading" accessibilityRole="header">
        By category
      </Text>
      {categories.map(({ name, amount, share }) => (
        <View key={name} style={styles.category}>
          <View style={styles.row}>
            <Text>{name}</Text>
            <Text>{formatKD(amount)}</Text>
          </View>
          <View style={[styles.track, { backgroundColor: theme.muted }]}>
            <View
              style={[styles.bar, { backgroundColor: theme.accent, width: `${share * 100}%` }]}
            />
          </View>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  // Three across when there is room, otherwise they wrap.
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  stat: { flexGrow: 1, flexBasis: 150, gap: space.xs },
  category: { gap: space.xs },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: space.md },
  track: { height: 8, borderRadius: radius.pill, overflow: 'hidden' },
  bar: { height: 8, borderRadius: radius.pill },
});
