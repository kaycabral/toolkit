'use client'

import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { RadioGroup } from 'radix-ui'
import { useSyncExternalStore } from 'react'

import { cn } from '../lib/cn'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip'

/*
 * The standard theme choice of every settings
 * modal (system, light, dark) as the Claude app draws it — a compact segmented
 * control of three icons — on top of the `ThemeProvider` (next-themes) the DS
 * already ships.
 */

export type ThemeChoice = 'system' | 'light' | 'dark'

export type ThemeSettingLabels = {
  group: string
  system: string
  light: string
  dark: string
}

const DEFAULT_LABELS: ThemeSettingLabels = {
  group: 'Tema',
  system: 'Sistema',
  light: 'Claro',
  dark: 'Escuro',
}

const CHOICES = [
  { value: 'system', icon: Monitor },
  { value: 'light', icon: Sun },
  { value: 'dark', icon: Moon },
] as const satisfies readonly { value: ThemeChoice; icon: unknown }[]

const subscribeNothing = () => () => {}

/** True once hydrated: next-themes only knows the stored theme in the browser. */
function useHydrated() {
  return useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  )
}

/** System, light or dark as three icon segments; next-themes stores the choice. */
export function ThemeSetting({
  labels: labelsProp,
  className,
}: {
  labels?: Partial<ThemeSettingLabels>
  className?: string
}) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const { theme, setTheme } = useTheme()
  const hydrated = useHydrated()
  const value = hydrated ? (theme ?? 'system') : undefined

  return (
    <TooltipProvider>
      <RadioGroup.Root
        aria-label={labels.group}
        value={value}
        onValueChange={setTheme}
        orientation="horizontal"
        className={cn('inline-flex gap-0.5', className)}
      >
        {CHOICES.map(({ value: choice, icon: Icon }) => (
          <Tooltip key={choice}>
            <TooltipTrigger asChild>
              <RadioGroup.Item
                value={choice}
                aria-label={labels[choice]}
                className="text-muted-foreground hover:text-foreground data-[state=checked]:bg-foreground/10 data-[state=checked]:text-foreground focus-visible:ring-ring/50 flex size-7 cursor-pointer items-center justify-center rounded-sm transition-colors outline-none focus-visible:ring-2"
              >
                <Icon aria-hidden className="size-4" />
              </RadioGroup.Item>
            </TooltipTrigger>
            <TooltipContent side="bottom">{labels[choice]}</TooltipContent>
          </Tooltip>
        ))}
      </RadioGroup.Root>
    </TooltipProvider>
  )
}
