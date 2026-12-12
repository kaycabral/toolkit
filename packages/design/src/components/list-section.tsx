import type * as React from 'react'

/** A heading row of a sectioned `List` (e.g. a day), as its own list item. */
export function ListSectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <li data-slot="list-section" className="px-4 pt-4 pb-1 first:pt-2 max-md:px-0">
      <h3 className="text-muted-foreground text-xs font-medium">{children}</h3>
    </li>
  )
}

/** Phones only: the row's value on its own line, right-aligned under the description. */
export function ListItemStackedTrailing({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-slot="list-item-stacked-trailing"
      className="self-end text-sm font-semibold tabular-nums md:hidden"
    >
      {children}
    </div>
  )
}
