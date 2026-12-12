import type * as React from 'react'

/**
 * A heading row of a sectioned `List` (e.g. a day), as its own list item. It
 * sticks to the top of the scrolling area while its rows pass under it, so a
 * long section still says what it belongs to (the bordered frame clips with
 * `overflow-clip`, which unlike `overflow-hidden` lets it stick).
 */
export function ListSectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <li
      data-slot="list-section"
      className="bg-background sticky top-0 z-10 px-4 pt-4 pb-1 first:pt-2 max-md:-mx-3 max-md:w-[calc(100%+1.5rem)] max-md:px-3"
    >
      <h3 className="text-muted-foreground text-xs font-medium">{children}</h3>
    </li>
  )
}

/**
 * Phones only: the row's value, right-aligned on the description's last line
 * (its own line when there is no description). Wider screens show only the
 * description: the value lives in the right column. Without a value, just the
 * description.
 */
export function ListItemStackedTrailing({
  description,
  children,
}: {
  description: React.ReactNode
  children?: React.ReactNode
}) {
  if (children == null) return description
  return (
    <div className="flex min-w-0 items-end gap-2">
      {description}
      <div
        data-slot="list-item-stacked-trailing"
        className="ml-auto shrink-0 text-sm font-semibold tabular-nums md:hidden"
      >
        {children}
      </div>
    </div>
  )
}
