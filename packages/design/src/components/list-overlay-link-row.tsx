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
}: {
  row: { title: React.ReactNode; linkLabel?: string; href?: string }
  link: React.ElementType
  inner: React.ReactNode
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
