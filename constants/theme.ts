export const BrandTheme = {
  colors: {
    background: '#f4f9ff',
    surface: '#ffffff',
    surfaceSoft: '#f8fbff',
    border: '#d8e7fb',
    text: '#10233f',
    textMuted: '#60748f',
    primary: '#1f8ef1',
    primaryDark: '#1268c7',
    cyan: '#50c6f8',
    success: '#15a46f',
    danger: '#dc5d67',
    warning: '#f4b740',
    shadow: 'rgba(16, 35, 63, 0.12)',
    white: '#ffffff',
  },
  radius: {
    sm: 14,
    md: 20,
    lg: 28,
    xl: 36,
    pill: 999,
  },
  spacing: {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 40,
  },
};

export const Colors = {
  light: {
    text: BrandTheme.colors.text,
    background: BrandTheme.colors.background,
    tint: BrandTheme.colors.primary,
    icon: BrandTheme.colors.textMuted,
    tabIconDefault: '#8ea0b8',
    tabIconSelected: BrandTheme.colors.primary,
  },
  dark: {
    text: BrandTheme.colors.text,
    background: BrandTheme.colors.background,
    tint: BrandTheme.colors.primary,
    icon: BrandTheme.colors.textMuted,
    tabIconDefault: '#8ea0b8',
    tabIconSelected: BrandTheme.colors.primary,
  },
};
