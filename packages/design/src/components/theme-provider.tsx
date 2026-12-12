'use client'

import { ThemeProvider as NextThemesProvider, useTheme } from 'next-themes'
import * as React from 'react'

/**
 * The app's `theme-color` metas (Next's `viewport.themeColor`, one per
 * `prefers-color-scheme`) follow the system, not the theme picked in the app,
 * so a phone's status bar kept the old color until the app was reopened (iOS
 * reads the meta live). Points every meta at the color the app declared for
 * the resolved theme; the declared colors stay in `data-theme-color`.
 */
function themeColorMetas(): HTMLMetaElement[] {
  return [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')]
}

/** What the status bar would read now: `media` (or '') + color, per meta. */
export function currentThemeColors(): string[] {
  return themeColorMetas().map((m) => `${m.getAttribute('media') ?? ''}${m.content}`)
}

function syncThemeColor(resolved: string | undefined) {
  if (resolved !== 'light' && resolved !== 'dark') return
  const metas = themeColorMetas()
  for (const meta of metas) {
    meta.dataset.themeColor ??= meta.content
    meta.dataset.themeMedia ??= meta.getAttribute('media') ?? ''
  }
  const chosen =
    metas.find((m) => m.dataset.themeMedia?.includes(resolved)) ??
    metas.find((m) => m.dataset.themeMedia === '')
  const color = chosen?.dataset.themeColor
  if (color === undefined) return
  for (const meta of metas) {
    meta.content = color
    meta.removeAttribute('media')
  }
}

function ThemeColorSync() {
  const { resolvedTheme } = useTheme()
  React.useEffect(() => syncThemeColor(resolvedTheme), [resolvedTheme])
  return null
}

/**
 * Client boundary around `next-themes`' provider, so a Server Component root
 * layout can mount it. Props are passed through unchanged. It also keeps the
 * `theme-color` meta (the phone's status bar) on the theme picked in the app.
 *
 * @example
 * ```tsx
 * <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
 *   {children}
 * </ThemeProvider>
 * ```
 */
function ThemeProvider({
  children,
  attribute = 'class',
  defaultTheme = 'system',
  enableSystem = true,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  // Defaults: follow the system until the user picks a theme (`ThemeSetting`).
  return (
    <NextThemesProvider
      attribute={attribute}
      defaultTheme={defaultTheme}
      enableSystem={enableSystem}
      {...props}
    >
      <ThemeColorSync />
      {children}
    </NextThemesProvider>
  )
}

export { ThemeProvider }
