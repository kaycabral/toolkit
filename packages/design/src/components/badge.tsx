import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type * as React from 'react'

import { cn } from '../lib/cn'

const badgeVariants = cva(
  'group/badge focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:ring-[3px] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&>svg]:pointer-events-none [&>svg]:size-3!',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground [a]:hover:bg-primary/80',
        secondary: 'bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80',
        destructive:
          'bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20',
        // Status variants, tinted like `destructive`; same colors as `tone`.
        success:
          'bg-success/15 text-success-muted-foreground focus-visible:ring-success/20 [a]:hover:bg-success/25',
        warning:
          'bg-warning/15 text-warning-muted-foreground focus-visible:ring-warning/20 [a]:hover:bg-warning/25',
        info: 'bg-info/15 text-info-muted-foreground focus-visible:ring-info/20 [a]:hover:bg-info/25',
        outline: 'border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground',
        ghost: 'hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50',
        link: 'text-interactive hover:text-interactive-hover underline-offset-4 hover:underline',
      },
      /**
       * Semantic tint on top of any `variant` (wins over its colors). Use it
       * for status: `<Badge tone="success">`.
       */
      tone: {
        neutral: 'bg-muted text-muted-foreground [a]:hover:bg-muted/80',
        success:
          'bg-success-muted text-success-muted-foreground focus-visible:ring-success/20 [a]:hover:bg-success-muted/80',
        warning:
          'bg-warning-muted text-warning-muted-foreground focus-visible:ring-warning/20 [a]:hover:bg-warning-muted/80',
        info: 'bg-info-muted text-info-muted-foreground focus-visible:ring-info/20 [a]:hover:bg-info-muted/80',
        destructive:
          'bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 [a]:hover:bg-destructive/20',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

function Badge({
  className,
  variant = 'default',
  tone,
  asChild = false,
  ...props
}: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'span'

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      data-tone={tone ?? undefined}
      className={cn(badgeVariants({ variant, tone }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
