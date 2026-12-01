import type * as React from 'react'

import { cn } from '../lib/cn'

/** Horizontal rule with a centered label ("ou"), as between login options. */
function Divider({ className, children, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      data-slot="divider"
      className={cn(
        'text-muted-foreground flex items-center gap-3 text-xs uppercase before:bg-border before:h-px before:flex-1 after:bg-border after:h-px after:flex-1',
        !children && 'gap-0',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export { Divider }
