'use client'

import { Info } from 'lucide-react'
import type * as React from 'react'

import { cn } from '../lib/cn'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

/**
 * An "i" beside a title that explains it: how a number is worked out, where it
 * comes from. Opens on a tap as on a click (a tooltip never shows on a phone).
 */
export function InfoHint({
  label = 'Como é calculado',
  className,
  children,
}: {
  /** Accessible name of the button. */
  label?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <Popover>
      <PopoverTrigger
        aria-label={label}
        data-slot="info-hint"
        className={cn(
          // The target is larger than the glyph, without taking room in the line.
          'text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 relative inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none after:absolute after:-inset-2.5 focus-visible:ring-3 [&_svg]:size-4',
          className,
        )}
      >
        <Info aria-hidden />
      </PopoverTrigger>
      <PopoverContent align="start" collisionPadding={16} className="text-sm font-normal">
        {children}
      </PopoverContent>
    </Popover>
  )
}
