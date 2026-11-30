/**
 * Light-theme color tokens as plain values, for places CSS custom properties
 * do not reach (OG images, emails, canvas). Mirrors `:root` in `tokens.css`;
 * `tokens.test.ts` keeps both in sync.
 */
export const tokens = {
  background: { oklch: 'oklch(0.985 0 0)', hex: '#fafafa' },
  foreground: { oklch: 'oklch(0.145 0 0)', hex: '#0a0a0a' },
  card: { oklch: 'oklch(1 0 0)', hex: '#ffffff' },
  cardForeground: { oklch: 'oklch(0.145 0 0)', hex: '#0a0a0a' },
  popover: { oklch: 'oklch(1 0 0)', hex: '#ffffff' },
  popoverForeground: { oklch: 'oklch(0.145 0 0)', hex: '#0a0a0a' },
  sheet: { oklch: 'oklch(0.965 0 0)', hex: '#f3f3f3' },
  sheetRaised: { oklch: 'oklch(1 0 0)', hex: '#ffffff' },
  primary: { oklch: 'oklch(0.205 0 0)', hex: '#171717' },
  primaryForeground: { oklch: 'oklch(0.985 0 0)', hex: '#fafafa' },
  secondary: { oklch: 'oklch(0.97 0 0)', hex: '#f5f5f5' },
  secondaryForeground: { oklch: 'oklch(0.205 0 0)', hex: '#171717' },
  muted: { oklch: 'oklch(0.97 0 0)', hex: '#f5f5f5' },
  mutedForeground: { oklch: 'oklch(0.556 0 0)', hex: '#737373' },
  accent: { oklch: 'oklch(0.97 0 0)', hex: '#f5f5f5' },
  accentForeground: { oklch: 'oklch(0.205 0 0)', hex: '#171717' },
  destructive: { oklch: 'oklch(0.577 0.245 27.325)', hex: '#e7000b' },
  border: { oklch: 'oklch(0.922 0 0)', hex: '#e5e5e5' },
  input: { oklch: 'oklch(0.922 0 0)', hex: '#e5e5e5' },
  ring: { oklch: 'oklch(0.708 0 0)', hex: '#a1a1a1' },
  wa: { oklch: 'oklch(0.64 0.155 152)', hex: '#26a65a' },
  waForeground: { oklch: 'oklch(0.99 0 0)', hex: '#fcfcfc' },
  success: { oklch: 'oklch(0.527 0.154 150.069)', hex: '#008236' },
  successForeground: { oklch: 'oklch(0.985 0 0)', hex: '#fafafa' },
  successMuted: { oklch: 'oklch(0.962 0.044 156.743)', hex: '#dcfce7' },
  successMutedForeground: { oklch: 'oklch(0.448 0.119 151.328)', hex: '#016630' },
  warning: { oklch: 'oklch(0.769 0.188 70.08)', hex: '#fe9a00' },
  warningForeground: { oklch: 'oklch(0.279 0.077 45.635)', hex: '#461901' },
  warningMuted: { oklch: 'oklch(0.962 0.059 95.617)', hex: '#fef3c6' },
  warningMutedForeground: { oklch: 'oklch(0.473 0.137 46.201)', hex: '#973c00' },
  info: { oklch: 'oklch(0.5 0.134 242.749)', hex: '#0069a8' },
  infoForeground: { oklch: 'oklch(0.985 0 0)', hex: '#fafafa' },
  infoMuted: { oklch: 'oklch(0.951 0.026 236.824)', hex: '#dff2fe' },
  infoMutedForeground: { oklch: 'oklch(0.443 0.11 240.79)', hex: '#00598a' },
  positive: { oklch: 'oklch(0.527 0.154 150.069)', hex: '#008236' },
  negative: { oklch: 'oklch(0.577 0.245 27.325)', hex: '#e7000b' },
} as const satisfies Record<string, { oklch: string; hex: string }>

export type TokenName = keyof typeof tokens
