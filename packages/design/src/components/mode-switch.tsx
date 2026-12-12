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
 * of the sidebar). 28px tall, fits the toolbar row; each segment shows its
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
      className={cn('h-7 gap-0 rounded-md', className)}
    >
      {options.map((option) => (
        <Tooltip key={option.value}>
          <SegmentedControlItem
            asChild
            value={option.value}
            aria-label={option.label}
            className="size-6 flex-none rounded-[5px] px-0 [&_svg]:size-3.5"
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
