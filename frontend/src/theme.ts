export const Colors = {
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
