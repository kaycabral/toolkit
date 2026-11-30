'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'
import type * as React from 'react'

/**
 * Client boundary around `next-themes`' provider, so a Server Component root
 * layout can mount it. Props are passed through unchanged.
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
      {children}
    </NextThemesProvider>
  )
}

export { ThemeProvider }
