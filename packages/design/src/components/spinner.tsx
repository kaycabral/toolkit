import { LoaderCircle } from 'lucide-react'
import type * as React from 'react'

import { cn } from '../lib/cn'

/** Inline activity indicator; decorative, so pair it with a visible or live label. */
export function Spinner({ className, ...props }: React.ComponentProps<typeof LoaderCircle>) {
  return (
    <LoaderCircle
      data-slot="spinner"
      aria-hidden
      className={cn('size-4 animate-spin', className)}
      {...props}
    />
  )
}
