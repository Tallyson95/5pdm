export const lightColors = {
  primary: '#1D9E75',
  primaryDark: '#0F6E56',
  primaryLight: '#E1F5EE',
  primaryMid: '#9FE1CB',

  bg: '#F7F7F5',
  surface: '#FFFFFF',
  surfaceSecondary: '#F1EFE8',

  textPrimary: '#1A1A18',
  textSecondary: '#5F5E5A',
  textTertiary: '#888780',
  textOnPrimary: '#E1F5EE',

  border: 'rgba(26,26,24,0.10)',
  borderMed: 'rgba(26,26,24,0.18)',

  amber: '#EF9F27',
  amberLight: '#FAEEDA',
  coral: '#D85A30',
  coralLight: '#FAECE7',
  purple: '#534AB7',
  purpleLight: '#EEEDFE',

  danger: '#E24B4A',
  dangerLight: '#FCEBEB',
};

export const darkColors = {
  primary: '#1D9E75',
  primaryDark: '#0F6E56',
  primaryLight: '#0D2E24',
  primaryMid: '#1A5442',

  bg: '#0F1117',
  surface: '#1A1D27',
  surfaceSecondary: '#252836',

  textPrimary: '#E8E8E6',
  textSecondary: '#9A9998',
  textTertiary: '#666563',
  textOnPrimary: '#E1F5EE',

  border: 'rgba(255,255,255,0.08)',
  borderMed: 'rgba(255,255,255,0.14)',

  amber: '#EF9F27',
  amberLight: '#2A1F08',
  coral: '#D85A30',
  coralLight: '#2A1208',
  purple: '#534AB7',
  purpleLight: '#1A1835',

  danger: '#E24B4A',
  dangerLight: '#2A1010',
};

export type ThemeColors = typeof lightColors;

// Static export for backwards compat with non-theme-aware code
export const Colors = lightColors;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 999,
};

export const Typography = {
  h1: { fontSize: 22, fontWeight: '500' as const },
  h2: { fontSize: 18, fontWeight: '500' as const },
  h3: { fontSize: 16, fontWeight: '500' as const },
  body: { fontSize: 14, fontWeight: '400' as const, lineHeight: 22 },
  small: { fontSize: 12, fontWeight: '400' as const, lineHeight: 18 },
  tiny: { fontSize: 11, fontWeight: '400' as const },
  label: { fontSize: 11, fontWeight: '500' as const, letterSpacing: 0.5 },
};
