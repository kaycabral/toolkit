'use client'

import * as React from 'react'

const THEME_ATTRIBUTES = ['class', 'data-theme', 'style']

function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: THEME_ATTRIBUTES,
  })
  return () => observer.disconnect()
}

function readAppliedTheme(): string {
  const root = document.documentElement
  const named = root.getAttribute('data-theme')
  if (named) return named
  if (root.classList.contains('dark')) return 'dark'
  return root.style.colorScheme || 'light'
}

function serverTheme(): string {
  return 'system'
}

/**
 * A key that changes once the theme is applied to `<html>`, for translucent
 * bars (`backdrop-filter`). WebKit (iOS Safari) keeps the blurred layer it
 * painted and doesn't repaint it when the theme's CSS variables change, so the
 * bar keeps the old color. Keying the bar on this value remounts it after the
 * new theme is on the document, so its first paint already uses the new
 * colors. It follows `<html>` and not `useTheme()`: `next-themes` swaps the
 * class in an effect after the render that changes `resolvedTheme`, so a key
 * taken from `resolvedTheme` remounts the bar while the old theme is still on.
 */
export function useThemeRepaintKey(): string {
  return React.useSyncExternalStore(subscribe, readAppliedTheme, serverTheme)
}
