'use client'

import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui'
import * as React from 'react'

import { cn } from '../lib/cn'

type SegmentedControlProps = Omit<
  React.ComponentProps<typeof ToggleGroupPrimitive.Root>,
  'type' | 'value' | 'defaultValue' | 'onValueChange'
> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

/**
 * Single-choice segmented control (Day | Week). Always keeps one segment
 * selected; uses the `segmented-track` / `segmented-thumb` tokens.
 */
function SegmentedControl({
  className,
  value: valueProp,
  defaultValue,
  onValueChange,
  ...props
}: SegmentedControlProps) {
  const [inner, setInner] = React.useState(defaultValue ?? '')
  const value = valueProp ?? inner
  return (
    <ToggleGroupPrimitive.Root
      type="single"
      data-slot="segmented-control"
      value={value}
      onValueChange={(v: string) => {
        if (!v) return
        setInner(v)
        onValueChange?.(v)
      }}
      className={cn(
        'bg-segmented-track inline-flex h-8 w-fit items-center gap-0.5 rounded-lg p-0.5',
        className,
      )}
      {...props}
    />
  )
}

function SegmentedControlItem({
  className,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="segmented-control-item"
      className={cn(
        'text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 data-[state=on]:bg-segmented-thumb data-[state=on]:text-foreground inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-ui font-medium whitespace-nowrap transition-[color,background-color,box-shadow] duration-150 ease-standard outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 data-[state=on]:shadow-sm [&_svg]:size-4 [&_svg]:shrink-0',
        className,
      )}
      {...props}
    />
  )
}

export { SegmentedControl, SegmentedControlItem }
