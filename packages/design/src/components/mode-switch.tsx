'use client'

import type * as React from 'react'

import { cn } from '../lib/cn'
import { SegmentedControl, SegmentedControlItem } from './segmented-control'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip'

/** One mode of a `ModeSwitch`: its label names it (aria-label + tooltip). */
export type ModeSwitchOption = {
  value: string
  label: string
  icon: React.ComponentType<{ 'aria-hidden'?: boolean; className?: string }>
}

export type ModeSwitchProps = {
  /** The selected mode. */
  value: string
  /** Fired with the newly selected mode. */
  onValueChange: (value: string) => void
  /** The modes, as icon-only segments. */
  options: ModeSwitchOption[]
  /** Names the whole control (e.g. `Modo`). */
  'aria-label': string
  className?: string
}

/**
 * Compact icon-only segmented control (Claude's "Chat | Code" toggle on top
 * of the sidebar). 30px tall with 34×26px segments and 16px icons, fits the toolbar row; each segment shows its
 * label in a tooltip.
 */
export function ModeSwitch({
  value,
  onValueChange,
  options,
  'aria-label': ariaLabel,
  className,
}: ModeSwitchProps) {
  return (
    <SegmentedControl
      data-slot="mode-switch"
      role="radiogroup"
      aria-label={ariaLabel}
      value={value}
      onValueChange={onValueChange}
      className={cn('h-[30px] gap-0 rounded-lg p-0.5', className)}
    >
      {options.map((option) => (
        <Tooltip key={option.value}>
          <SegmentedControlItem
            asChild
            value={option.value}
            aria-label={option.label}
            className="h-full w-[34px] flex-none rounded-md border border-transparent px-0 data-[state=on]:border-border data-[state=on]:shadow-none [&_svg]:size-4"
          >
            <TooltipTrigger>
              <option.icon aria-hidden />
            </TooltipTrigger>
          </SegmentedControlItem>
          <TooltipContent side="bottom">{option.label}</TooltipContent>
        </Tooltip>
      ))}
    </SegmentedControl>
  )
}
