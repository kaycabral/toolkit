import { cva, type VariantProps } from 'class-variance-authority'
import type * as React from 'react'

import { cn } from '../lib/cn'

// Every screen shares ONE outer frame — the list width (`max-w-7xl`), centered —
// so the content's left edge lines up across every route (lists, forms, detail).
// The `width` variant only controls the *content column* inside that frame:
//   • `default` fills the frame (lists, tables, dashboards),
//   • `narrow`  constrains forms / short content to a readable column anchored
//     LEFT — never stretched across the screen, never centered away from lists,
//   • `full`    drops the cap for genuine full-bleed surfaces.
// Phones use the Claude app's spacing: a 16px gutter on the sides and under
// the app bar (cards and inputs never touch the bar; a list's first row starts
// about where the Claude app's does) and 64px at the bottom to clear the
// floating action (44px + 16px; the shell adds the home indicator).
// Phones: the frame and its column stretch to the screen's height, so an empty
// state can center itself vertically in what is left under the app bar.
const frameVariants = cva('w-full flex-1 px-4 pt-4 pb-16 max-md:flex max-md:flex-col md:p-6', {
  variants: {
    width: {
      narrow: 'mx-auto max-w-7xl',
      default: 'mx-auto max-w-7xl',
      full: '',
    },
  },
  defaultVariants: {
    width: 'default',
  },
})

// The content column stacks the screen's blocks with the DS rhythm (24px), so
// every route and its loading skeleton share the same vertical spacing — apps
// don't space sections themselves.
const contentVariants = cva('flex w-full flex-col gap-6 max-md:flex-1', {
  variants: {
    width: {
      narrow: 'max-w-2xl',
      default: '',
      full: '',
    },
  },
  defaultVariants: {
    width: 'default',
  },
})

function Main({
  className,
  width = 'default',
  children,
  ...props
}: React.ComponentProps<'main'> & VariantProps<typeof frameVariants>) {
  return (
    <main data-slot="main" data-width={width} className={frameVariants({ width })} {...props}>
      {/* The caller's className styles the content column — width is the single
          source of its max-width, anchored left within the shared frame. */}
      <div data-slot="main-content" className={cn(contentVariants({ width }), className)}>
        {children}
      </div>
    </main>
  )
}

// Back-compat alias: the public knob is the same `width` variant, now split
// across frame + content. Consumers that read variants keep working.
const mainVariants = frameVariants

export { Main, mainVariants }
