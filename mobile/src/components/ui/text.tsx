import { StyleSheet, Text as NativeText, type TextProps as NativeTextProps } from 'react-native';

import { useTheme, type Theme } from '@/lib/theme';

type TextProps = NativeTextProps & {
  variant?: keyof typeof variants;
  color?: keyof Pick<Theme, 'text' | 'textMuted' | 'link' | 'onAccent' | 'danger'>;
};

export function Text({ variant = 'body', color = 'text', style, ...props }: TextProps) {
  const theme = useTheme();
  return <NativeText style={[variants[variant], { color: theme[color] }, style]} {...props} />;
}

const variants = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '700' },
  heading: { fontSize: 18, fontWeight: '600' },
  stat: { fontSize: 20, fontWeight: '700', fontVariant: ['tabular-nums'] },
  body: { fontSize: 16 },
  strong: { fontSize: 16, fontWeight: '600' },
  small: { fontSize: 13 },
});
