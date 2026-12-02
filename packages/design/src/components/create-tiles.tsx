import { Slot } from 'radix-ui'
import type * as React from 'react'

import { cn } from '../lib/cn'
import { Badge } from './badge'

type CreateTilesProps = React.ComponentProps<'section'> & {
  /** Heading above the grid ("Crie algo novo"). */
  label?: React.ReactNode
}

/** "Crie algo novo" grid of `CreateTile`s, as on Claude's Artefatos. */
function CreateTiles({ label, className, children, ...props }: CreateTilesProps) {
  return (
    <section data-slot="create-tiles" className={cn('flex flex-col gap-2', className)} {...props}>
      {label ? (
        <h2 data-slot="create-tiles-label" className="text-muted-foreground text-ui">
          {label}
        </h2>
      ) : null}
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2">{children}</ul>
    </section>
  )
}

type CreateTileProps = Omit<React.ComponentProps<'button'>, 'color' | 'children'> & {
  icon: React.ReactNode
  label: React.ReactNode
  /** Corner badge, e.g. "Beta". */
  badge?: React.ReactNode
  /** Tile background (any CSS color). Defaults to the `sunken` surface. */
  color?: string
  /** Wraps the tile's content in the app's link: `(children) => <Link href="…">{children}</Link>`. */
  render?: (children: React.ReactNode) => React.ReactElement
}

/** One tile: a colored square with an icon, the label under it, optional badge. */
function CreateTile({ icon, label, badge, color, render, className, ...props }: CreateTileProps) {
  const content = (
    <>
      <span
        data-slot="create-tile-art"
        style={color ? { backgroundColor: color } : undefined}
        className={cn(
          'relative flex aspect-[3/2] w-full items-center justify-center rounded-lg text-white transition-[filter] duration-150 ease-standard group-hover/create-tile:brightness-110 [&_svg]:size-8 [&_svg]:stroke-[1.5]',
          !color && 'bg-sunken text-muted-foreground',
        )}
      >
        {icon}
        {badge ? (
          <Badge className="absolute start-1.5 top-1.5 bg-black/40 text-white">{badge}</Badge>
        ) : null}
      </span>
      <span className="truncate px-0.5 text-ui">{label}</span>
    </>
  )
  const classes = cn(
    'group/create-tile focus-visible:ring-ring/50 flex w-full flex-col gap-1.5 rounded-lg text-start outline-none focus-visible:ring-[3px]',
    className,
  )
  return (
    <li data-slot="create-tile" className="min-w-0">
      {render ? (
        <Slot.Root className={classes} {...props}>
          {render(content)}
        </Slot.Root>
      ) : (
        <button type="button" className={classes} {...props}>
          {content}
        </button>
      )}
    </li>
  )
}

export { CreateTile, CreateTiles, type CreateTileProps, type CreateTilesProps }
