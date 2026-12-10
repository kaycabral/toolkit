'use client'

import { cva, type VariantProps } from 'class-variance-authority'
import { XIcon } from 'lucide-react'
import type * as React from 'react'

import { cn } from '../lib/cn'

const bannerVariants = cva(
  'relative flex w-full items-start gap-3 rounded-lg border p-3 text-ui [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0 [&>[data-slot=banner-icon]>svg]:size-4',
  {
    variants: {
      tone: {
        neutral:
          'bg-card border-border text-foreground [&>svg]:text-muted-foreground [&>[data-slot=banner-icon]]:text-muted-foreground',
        info: 'bg-info-muted border-transparent text-info-muted-foreground',
        success: 'bg-success-muted border-transparent text-success-muted-foreground',
        warning: 'bg-warning-muted border-transparent text-warning-muted-foreground',
        destructive: 'bg-destructive/10 border-transparent text-destructive',
      },
      bar: {
        true: 'items-center rounded-none border-x-0 border-t-0 px-4 md:px-6',
        false: '',
      },
    },
    defaultVariants: { tone: 'neutral', bar: false },
  },
)

type BannerProps = React.ComponentProps<'div'> &
  VariantProps<typeof bannerVariants> & {
    /** Leading icon (a lucide icon element), sized and tinted by the tone. */
    icon?: React.ReactNode
    /** Trailing action (e.g. a small Button). */
    action?: React.ReactNode
    /** Shows a dismiss ✕ and calls this on click. */
    onDismiss?: () => void
    dismissLabel?: string
  }

/**
 * Dismissible inline callout: icon + text + optional action + ✕. Announces as
 * `role="status"`; pass `role="group"` (with `aria-label`) when it wraps a form
 * or static content that should not be announced.
 */
function Banner({
  className,
  tone,
  bar,
  icon,
  action,
  onDismiss,
  dismissLabel = 'Dispensar',
  children,
  ...props
}: BannerProps) {
  return (
    <div
      role="status"
      data-slot="banner"
      data-tone={tone ?? 'neutral'}
      className={cn(bannerVariants({ tone, bar }), className)}
      {...props}
    >
      {icon ? (
        <span
          data-slot="banner-icon"
          aria-hidden="true"
          className={cn('flex h-lh shrink-0 items-center', bar && 'h-auto')}
        >
          {icon}
        </span>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</div>
      {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
      {onDismiss ? (
        <button
          type="button"
          aria-label={dismissLabel}
          onClick={onDismiss}
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 -m-1 rounded-sm p-1 outline-none focus-visible:ring-[3px]"
        >
          <XIcon className="size-4" />
        </button>
      ) : null}
    </div>
  )
}

function BannerTitle({ className, ...props }: React.ComponentProps<'p'>) {
  return <p data-slot="banner-title" className={cn('font-medium', className)} {...props} />
}

function BannerDescription({ className, ...props }: React.ComponentProps<'p'>) {
  return <p data-slot="banner-description" className={cn('opacity-80', className)} {...props} />
}

export { Banner, BannerDescription, BannerTitle, bannerVariants }
