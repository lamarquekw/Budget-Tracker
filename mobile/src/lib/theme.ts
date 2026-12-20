import { useColorScheme } from 'react-native';

const light = {
  background: '#fafafa',
  surface: '#ffffff',
  border: '#e4e4e7',
  text: '#18181b',
  textMuted: '#52525b',
  muted: '#f4f4f5',
  accent: '#047857',
  onAccent: '#ffffff',
  link: '#047857',
  danger: '#b91c1c',
};

const dark: typeof light = {
  background: '#000000',
  surface: '#09090b',
  border: '#27272a',
  text: '#fafafa',
  textMuted: '#a1a1aa',
  muted: '#27272a',
  accent: '#047857',
  onAccent: '#ffffff',
  link: '#34d399',
  danger: '#f87171',
};

export type Theme = typeof light;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
export const radius = { control: 10, card: 16, pill: 999 } as const;

// Keeps lines readable on tablets and in landscape.
export const MAX_CONTENT_WIDTH = 720;
