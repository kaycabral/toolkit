import type * as React from 'react'

import { cn } from '../lib/cn'
import { listItemVariants } from './list-item-variants'

const ROW_LOOK = listItemVariants()

/**
 * A list row that is a link and also carries a ⋯ menu. A button can't nest
 * inside a link, so the link is a layer over the whole row and the actions sit
 * above it: tapping the row follows the link, a long press on a phone previews
 * it, and the ⋯ keeps working.
 */
export function OverlayLinkRow({
  row,
  link: LinkComponent,
  inner,
  className,
}: {
  row: { title: React.ReactNode; linkLabel?: string; href?: string }
  link: React.ElementType
  inner: React.ReactNode
  className?: string
}) {
  const label = row.linkLabel ?? (typeof row.title === 'string' ? row.title : undefined)
  return (
    <div
      data-slot="list-item"
      data-interactive
      className={cn(
        ROW_LOOK,
        'hover:bg-accent/40 relative transition-colors',
        'has-[[data-slot=list-item-link]:focus-visible]:ring-ring/50 has-[[data-slot=list-item-link]:focus-visible]:ring-2 has-[[data-slot=list-item-link]:focus-visible]:ring-inset',
        '[&_[data-slot=list-item-actions]]:relative [&_[data-slot=list-item-actions]]:z-10',
        className,
      )}
    >
      <LinkComponent
        href={row.href}
        data-slot="list-item-link"
        aria-label={label}
        className="absolute inset-0 outline-none"
      />
      {inner}
    </div>
  )
}

/**
 * A list row that is a button and also carries actions (a quick action, a ⋯
 * menu). A button can't nest inside a button, so the row's button is a layer
 * over the whole row and the actions sit above it.
 */
export function OverlayButtonRow({
  row,
  inner,
  className,
}: {
  row: { title: React.ReactNode; linkLabel?: string; onClick?: () => void }
  inner: React.ReactNode
  className?: string
}) {
  const label = row.linkLabel ?? (typeof row.title === 'string' ? row.title : undefined)
  return (
    <div
      data-slot="list-item"
      data-interactive
      className={cn(
        ROW_LOOK,
        'hover:bg-accent/40 relative transition-colors',
        'has-[[data-slot=list-item-button]:focus-visible]:ring-ring/50 has-[[data-slot=list-item-button]:focus-visible]:ring-2 has-[[data-slot=list-item-button]:focus-visible]:ring-inset',
        '[&_[data-slot=list-item-actions]]:relative [&_[data-slot=list-item-actions]]:z-10',
        className,
      )}
    >
      <button
        type="button"
        data-slot="list-item-button"
        aria-label={label}
        onClick={row.onClick}
        className="absolute inset-0 cursor-pointer outline-none"
      />
      {inner}
    </div>
  )
}
