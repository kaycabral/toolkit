import type * as React from 'react'

import { cn } from '../lib/cn'

type AuthSplitScreenProps = React.ComponentProps<'div'> & {
  /**
   * Decorative panel rendered beside the entry column from `md` up, as an inset
   * rounded card. Purely visual: it is `aria-hidden`, so it must never carry
   * information needed to complete the flow. Omit it to render a plain single
   * column at every width.
   */
  visual?: React.ReactNode
  /** Brand mark (logo + name) pinned to the top-left bar. */
  brand?: React.ReactNode
  /** Secondary action pinned to the top-right bar, e.g. a link to the site. */
  headerAction?: React.ReactNode
}

/**
 * Full-screen authentication layout: a top bar with the brand, an entry column
 * (headline, providers card) and, from `md` up, a decorative inset panel.
 *
 * The panel is gated by CSS (`hidden md:flex`), so `md` (768px) is where the
 * split turns ON — below it the entry column stands alone, centered. jsdom
 * cannot evaluate media queries, so that direction is proven by the E2E specs
 * that drive real 390px and 768px viewports. CSS rather than `useIsMobile()`:
 * only decoration sits on that seam, so no `'use client'` and no
 * post-hydration flash.
 */
function AuthSplitScreen({
  visual,
  brand,
  headerAction,
  children,
  className,
  ...props
}: AuthSplitScreenProps) {
  return (
    <div
      data-slot="auth-split-screen"
      className={cn('flex min-h-dvh w-full flex-col', className)}
      {...props}
    >
      {brand || headerAction ? (
        <header
          data-slot="auth-split-screen-header"
          className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5 md:px-10"
        >
          <div>{brand}</div>
          {headerAction ? <div>{headerAction}</div> : null}
        </header>
      ) : null}
      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-10 px-6 pb-8 md:px-10">
        <main
          data-slot="auth-split-screen-content"
          className={cn(
            'flex w-full flex-col items-center justify-center py-10',
            visual ? 'md:w-1/2' : null,
          )}
        >
          <div className="w-full max-w-md">{children}</div>
        </main>
        {visual ? (
          <div
            data-slot="auth-split-screen-visual"
            data-visible-from="md"
            aria-hidden="true"
            className="bg-muted relative my-4 hidden max-h-[46rem] w-1/2 self-center overflow-hidden rounded-3xl md:flex md:aspect-[4/5] md:items-center md:justify-center"
          >
            {visual}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export { AuthSplitScreen, type AuthSplitScreenProps }
