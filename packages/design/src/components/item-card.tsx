import type * as React from 'react'

import { cn } from '../lib/cn'

type ItemCardProps = Omit<React.ComponentProps<'div'>, 'title'> & {
  icon?: React.ReactNode
  /** Preview area on top (ThumbnailCard look). */
  thumbnail?: React.ReactNode
  title: React.ReactNode
  meta?: React.ReactNode
  /** Trailing actions (pin, ⋯). Rendered above the overlay link. */
  actions?: React.ReactNode
  /** Makes the whole card a link/button via an overlay element. */
  overlay?: React.ReactNode
}

/**
 * Collection card: icon or thumbnail + title + meta + actions. Pass `overlay`
 * (e.g. `<Link className="absolute inset-0" />`) to make it clickable.
 */
function ItemCard({
  className,
  icon,
  thumbnail,
  title,
  meta,
  actions,
  overlay,
  ...props
}: ItemCardProps) {
  return (
    <div
      data-slot="item-card"
      className={cn(
        'group/item-card bg-card border-border hover:border-input focus-within:ring-ring/50 relative flex flex-col overflow-hidden rounded-lg border transition-colors duration-150 ease-standard focus-within:ring-[3px]',
        className,
      )}
      {...props}
    >
      {thumbnail ? (
        <div
          data-slot="item-card-thumbnail"
          className="bg-sunken aspect-[16/10] overflow-hidden border-b border-border"
        >
          {thumbnail}
        </div>
      ) : null}
      <div className="flex items-start gap-3 p-3">
        {icon ? (
          <span className="text-muted-foreground mt-0.5 shrink-0 [&_svg]:size-4">{icon}</span>
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-ui font-medium">{title}</span>
          {meta ? <span className="text-muted-foreground truncate text-xs">{meta}</span> : null}
        </div>
        {actions ? (
          <div className="relative z-10 -my-1 flex shrink-0 items-center">{actions}</div>
        ) : null}
      </div>
      {overlay}
    </div>
  )
}

export { ItemCard, type ItemCardProps }
