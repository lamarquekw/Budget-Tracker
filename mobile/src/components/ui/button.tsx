import { ActivityIndicator, Pressable, StyleSheet, type PressableProps } from 'react-native';

import { radius, space, useTheme } from '@/lib/theme';

import { Text } from './text';

type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  title: string;
  variant?: 'primary' | 'secondary' | 'plain' | 'danger';
  loading?: boolean;
};

export function Button({
  title,
  variant = 'primary',
  loading = false,
  disabled,
  ...props
}: ButtonProps) {
  const theme = useTheme();
  const inactive = disabled || loading;
  const color = { primary: 'onAccent', secondary: 'text', plain: 'link', danger: 'danger' } as const;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: Boolean(inactive), busy: loading }}
      disabled={inactive}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && { backgroundColor: theme.accent },
        variant === 'secondary' && { borderWidth: 1, borderColor: theme.border },
        (pressed || inactive) && styles.dimmed,
      ]}
      {...props}>
      {loading ? (
        <ActivityIndicator color={theme[color[variant]]} />
      ) : (
        <Text variant="strong" color={color[variant]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    paddingHorizontal: space.lg,
    borderRadius: radius.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dimmed: { opacity: 0.6 },
});
