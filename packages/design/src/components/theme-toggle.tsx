'use client'

import { MoonIcon, SunIcon } from 'lucide-react'
import { useTheme } from 'next-themes'
import * as React from 'react'

import { cn } from '../lib/cn'
import { Button } from './button'

type ThemeToggleLabels = {
  /** Visible name of the light theme (`text` variant). */
  light?: string
  /** Visible name of the dark theme (`text` variant). */
  dark?: string
  /** Accessible label of the button when it switches to light. */
  switchToLight?: string
  /** Accessible label of the button when it switches to dark. */
  switchToDark?: string
}

type ThemeToggleProps = Omit<React.ComponentProps<'button'>, 'children' | 'onClick'> & {
  /** `icon`: ghost icon button (sun/moon). `text`: mono uppercase label + glyph. */
  variant?: 'icon' | 'text'
  labels?: ThemeToggleLabels
}

const defaultLabels: Required<ThemeToggleLabels> = {
  light: 'claro',
  dark: 'escuro',
  switchToLight: 'Mudar para o tema claro',
  switchToDark: 'Mudar para o tema escuro',
}

function useMounted() {
  return React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
}

/**
 * Light/dark toggle wired to `next-themes` (mount the DS `ThemeProvider`).
 * Renders a neutral placeholder until hydrated so SSR markup never mismatches.
 */
function ThemeToggle({ variant = 'icon', labels, className, ...props }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useMounted()
  const l = { ...defaultLabels, ...labels }

  const isDark = mounted && resolvedTheme === 'dark'
  const next = isDark ? 'light' : 'dark'
  const label = isDark ? l.switchToLight : l.switchToDark

  if (variant === 'text') {
    let text = '— — —'
    if (mounted) text = isDark ? `${l.light} ☀` : `${l.dark} ☾`
    return (
      <button
        type="button"
        data-slot="theme-toggle"
        aria-label={label}
        onClick={() => setTheme(next)}
        className={cn(
          'text-muted-foreground hover:text-foreground focus-visible:text-foreground font-mono text-[0.7rem] tracking-[0.12em] uppercase transition-colors focus-visible:outline-none',
          className,
        )}
        {...props}
      >
        <span className="inline-block min-w-[3.5rem] text-right tabular-nums">{text}</span>
      </button>
    )
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      data-slot="theme-toggle"
      aria-label={label}
      onClick={() => setTheme(next)}
      className={className}
      {...props}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </Button>
  )
}

export { ThemeToggle, type ThemeToggleLabels, type ThemeToggleProps }
