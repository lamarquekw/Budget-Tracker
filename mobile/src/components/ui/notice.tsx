import { Text } from './text';

export function Notice({ tone, children }: { tone: 'error' | 'info'; children: string }) {
  return (
    <Text
      variant="small"
      color={tone === 'error' ? 'danger' : 'text'}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite">
      {children}
    </Text>
  );
}
