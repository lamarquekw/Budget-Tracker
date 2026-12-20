import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MAX_CONTENT_WIDTH, space, useTheme } from '@/lib/theme';

type FormScreenProps = { children: ReactNode; centered?: boolean; hasHeader?: boolean };

// Scrolls, stays clear of the keyboard and notch, and stops growing on tablets.
export function FormScreen({ children, centered = false, hasHeader = false }: FormScreenProps) {
  const theme = useTheme();
  return (
    <SafeAreaView
      edges={hasHeader ? ['left', 'right', 'bottom'] : undefined}
      style={[styles.fill, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={hasHeader ? 64 : 0}
        style={styles.fill}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.content, centered && styles.centered]}>
          <View style={[styles.inner, { maxWidth: centered ? 420 : MAX_CONTENT_WIDTH }]}>
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { flexGrow: 1, padding: space.lg, alignItems: 'center' },
  centered: { justifyContent: 'center' },
  inner: { width: '100%', gap: space.lg },
});
