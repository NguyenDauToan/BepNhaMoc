import { Platform, ViewStyle } from 'react-native';

export const COLORS = {
  success: '#2E7D32',
  onSuccess: '#FFFFFF',
  warning: '#C77700',
  onWarning: '#232323',

  primary: '#496811',
  onPrimary: '#FFFFFF',
  primaryContainer: '#AFD472',
  primaryContainerSoft: 'rgba(175, 212, 114, 0.58)',
  onPrimaryContainer: '#233600',

  secondary: '#695E2B',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#F2E3A3',
  onSecondaryContainer: '#393002',

  tertiary: '#884585',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#FDADF5',
  onTertiaryContainer: '#531554',

  error: '#BA1A1A',
  onError: '#FFFFFF',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#410002',

  background: '#FFF9ED',
  surface: '#FFF9ED',
  surfaceDim: '#EADA9B',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#FFF4CB',
  surfaceContainer: '#FEEEAD',
  surfaceContainerHigh: '#F8E8A8',
  surfaceContainerHighest: '#F2E3A3',
  onSurface: '#211B00',

  surfaceVariant: '#E0E5D1',
  onSurfaceVariant: '#44493A',
  outline: '#747969',
  outlineVariant: '#C4C8B6',
  outlineSoft: 'rgba(196, 200, 182, 0.45)',

  inverseSurface: '#393002',
  inverseOnSurface: '#FFF1BA',
  inversePrimary: '#AED371',

  mapBase: '#EAE6DA',
  mapPark: '#D5E5C5',
  mapWater: '#BDD6E6',
  mapAvenue: '#FFF8E1',
  mapStreet: '#FFFFFF',
  mapLabel: '#5C584C',
  backdrop: 'rgba(0, 0, 0, 0.45)',
  studioBackdrop: '#EFE7D2',
} as const;

export const FONTS = {
  headline: Platform.OS === 'web' ? '"Wellfleet", Georgia, serif' : 'Wellfleet',
  body: Platform.OS === 'web' ? '"Fredoka", system-ui, sans-serif' : 'Fredoka',
  mono: Platform.OS === 'web' ? '"DM Mono", monospace' : 'DM Mono',
} as const;

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
} as const;

export const SHADOWS: Record<'sm' | 'md' | 'lg', ViewStyle> = {
  sm: {
    shadowColor: '#211B00',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#211B00',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#211B00',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 8,
  },
};
