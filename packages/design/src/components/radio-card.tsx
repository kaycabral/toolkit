'use client'

import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import type * as React from 'react'

import { cn } from '../lib/cn'

/** Group of selectable option cards (e.g. visibility: Private / Team). */
function RadioCardGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-card-group"
      className={cn('grid gap-2', className)}
      {...props}
    />
  )
}

type RadioCardProps = React.ComponentProps<typeof RadioGroupPrimitive.Item> & {
  icon?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
}

function RadioCard({ className, icon, title, description, ...props }: RadioCardProps) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-card"
      className={cn(
        'border-border bg-card hover:bg-accent/50 focus-visible:ring-ring/50 data-[state=checked]:border-interactive data-[state=checked]:ring-interactive group/radio-card flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors duration-150 ease-standard outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 data-[state=checked]:ring-1',
        className,
      )}
      {...props}
    >
      {icon ? (
        <span className="text-muted-foreground mt-0.5 shrink-0 [&_svg]:size-4">{icon}</span>
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-ui font-medium">{title}</span>
        {description ? <span className="text-muted-foreground text-ui">{description}</span> : null}
      </span>
      <span
        aria-hidden
        className="border-input group-data-[state=checked]/radio-card:border-interactive group-data-[state=checked]/radio-card:bg-interactive mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border"
      >
        <span className="bg-interactive-foreground hidden size-1.5 rounded-full group-data-[state=checked]/radio-card:block" />
      </span>
    </RadioGroupPrimitive.Item>
  )
}

export { RadioCard, RadioCardGroup }
