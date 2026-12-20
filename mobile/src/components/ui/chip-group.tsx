import { Pressable, StyleSheet, View } from 'react-native';

import { radius, space, useTheme } from '@/lib/theme';

import { Text } from './text';

type ChipGroupProps = {
  label: string;
  showLabel?: boolean;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
};

// Pick one option. Wraps onto more lines when the screen is narrow.
export function ChipGroup({ label, showLabel = true, options, value, onChange }: ChipGroupProps) {
  const theme = useTheme();
  return (
    <View style={styles.group}>
      {showLabel && (
        <Text variant="small" color="textMuted">
          {label}
        </Text>
      )}
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.chips}>
        {options.map((option) => {
          const selected = option === value;
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => onChange(option)}
              style={[
                styles.chip,
                { backgroundColor: selected ? theme.accent : theme.muted },
              ]}>
              <Text variant="small" color={selected ? 'onAccent' : 'text'}>
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: space.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
  },
});
