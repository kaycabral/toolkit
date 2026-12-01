'use client'

import { useTheme } from 'next-themes'

/**
 * A key that changes with the resolved theme, for translucent bars
 * (`backdrop-filter`): browsers don't repaint the blurred backdrop when the
 * theme flips, so the bar keeps the old color until the content scrolls.
 * Keying the bar on the theme remounts it and paints it right away.
 */
export function useThemeRepaintKey(): string {
  const { resolvedTheme } = useTheme()
  return resolvedTheme ?? 'system'
}
