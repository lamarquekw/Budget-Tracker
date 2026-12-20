import { Alert, Platform } from 'react-native';

// Alert does nothing in the browser version, so use the browser's own dialogs there.
export function confirmDelete(name: string, onConfirm: () => void) {
  const title = `Delete "${name}"?`;
  if (Platform.OS === 'web') {
    if (window.confirm(title)) onConfirm();
    return;
  }
  Alert.alert(title, undefined, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onConfirm },
  ]);
}

export function showError(title: string, error: unknown) {
  const message = error instanceof Error ? error.message : 'Try again.';
  if (Platform.OS === 'web') window.alert(`${title}\n${message}`);
  else Alert.alert(title, message);
}
