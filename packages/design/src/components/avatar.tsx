'use client'

import { Avatar as AvatarPrimitive } from 'radix-ui'
import * as React from 'react'

import { cn } from '../lib/cn'

function Avatar({
  className,
  size = 'default',
  shape = 'circle',
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> & {
  size?: 'default' | 'sm' | 'lg'
  /** `square` (rounded corners) for things that are not people: a business, a space. */
  shape?: 'circle' | 'square'
}) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      data-shape={shape}
      className={cn(
        'group/avatar after:border-border relative flex size-8 shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:mix-blend-darken data-[size=lg]:size-10 data-[size=sm]:size-6 dark:after:mix-blend-lighten',
        'data-[shape=square]:rounded-md data-[shape=square]:after:rounded-md',
        className,
      )}
      {...props}
    />
  )
}

function AvatarImage({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn(
        'aspect-square size-full rounded-full object-cover group-data-[shape=square]/avatar:rounded-md',
        className,
      )}
      {...props}
    />
  )
}

/**
 * Fallback colors picked by `colorSeed`: solid enough to tell items apart at a
 * glance (e.g. which business is active), readable with white initials in
 * both themes.
 */
const AVATAR_COLORS = [
  'bg-sky-600 text-white',
  'bg-emerald-600 text-white',
  'bg-amber-600 text-white',
  'bg-rose-600 text-white',
  'bg-violet-600 text-white',
  'bg-teal-600 text-white',
  'bg-orange-600 text-white',
  'bg-indigo-600 text-white',
] as const

/** Stable palette index for a seed (same seed, same color, everywhere). */
export function avatarColorIndex(seed: string): number {
  let hash = 0
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash % AVATAR_COLORS.length
}

function AvatarFallback({
  className,
  colorSeed,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback> & {
  /** A stable id (e.g. a business id): paints the fallback with its own color. */
  colorSeed?: string
}) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        'bg-muted text-muted-foreground flex size-full items-center justify-center rounded-full text-sm group-data-[shape=square]/avatar:rounded-md group-data-[size=sm]/avatar:text-xs',
        colorSeed === undefined ? undefined : AVATAR_COLORS[avatarColorIndex(colorSeed)],
        className,
      )}
      {...props}
    />
  )
}

function AvatarBadge({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        'bg-primary text-primary-foreground ring-background absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-blend-color ring-2 select-none',
        'group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden',
        'group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2',
        'group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2',
        className,
      )}
      {...props}
    />
  )
}

type AvatarGroupProps = React.ComponentProps<'div'> & {
  /**
   * Show at most this many children; the rest collapse into an
   * `AvatarGroupCount` reading "+K". Omit to render every child.
   */
  max?: number
  /** Accessible name of the "+K" count. Defaults to `"+K"` (language-neutral); pass a localized label. */
  overflowLabel?: (hidden: number) => string
}

function AvatarGroup({ className, max, overflowLabel, children, ...props }: AvatarGroupProps) {
  const items = React.Children.toArray(children)
  const limit = max === undefined ? items.length : Math.max(0, Math.floor(max))
  const hidden = items.length - limit
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        'group/avatar-group *:data-[slot=avatar]:ring-background flex -space-x-2 *:data-[slot=avatar]:ring-2',
        className,
      )}
      {...props}
    >
      {hidden > 0 ? items.slice(0, limit) : children}
      {hidden > 0 ? (
        <AvatarGroupCount role="img" aria-label={overflowLabel?.(hidden) ?? `+${hidden}`}>
          +{hidden}
        </AvatarGroupCount>
      ) : null}
    </div>
  )
}

function AvatarGroupCount({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        'bg-muted text-muted-foreground ring-background relative flex size-8 shrink-0 items-center justify-center rounded-full text-sm ring-2 group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=sm]/avatar-group:size-6 [&>svg]:size-4 group-has-data-[size=lg]/avatar-group:[&>svg]:size-5 group-has-data-[size=sm]/avatar-group:[&>svg]:size-3',
        className,
      )}
      {...props}
    />
  )
}

export { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage }
