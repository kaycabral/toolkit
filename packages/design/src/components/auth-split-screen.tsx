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
  /**
   * Width and gutter of the top bar and the body, so the page lines up with the
   * app's marketing pages. Defaults to `max-w-[90rem] px-6 md:px-10`.
   */
  containerClassName?: string
}

/**
 * Full-screen authentication layout after claude.ai: a top bar with the brand,
 * the entry column and, from `lg` up, a decorative media panel.
 *
 * Breakpoints are CSS-only (no `'use client'`, no hydration flash):
 * - below `lg` (1024px) the panel is hidden and the entry column stands alone;
 * - from `lg` to `xl` the panel stacks under the entry column;
 * - from `xl` (1280px) the two sit side by side.
 * The panel keeps a 4:5 portrait ratio and, side by side, its width follows the
 * viewport height, so it barely resizes with the window width.
 */
function AuthSplitScreen({
  visual,
  brand,
  headerAction,
  containerClassName = 'max-w-[90rem] px-6 md:px-10',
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
          className={cn(
            'mx-auto flex w-full items-center justify-between py-5',
            containerClassName,
          )}
        >
          <div>{brand}</div>
          {headerAction ? <div>{headerAction}</div> : null}
        </header>
      ) : null}
      <div
        className={cn(
          'mx-auto grid w-full flex-1 grid-cols-1 gap-4 pb-8',
          containerClassName,
          visual ? 'xl:grid-cols-2' : null,
        )}
      >
        <main
          data-slot="auth-split-screen-content"
          className="flex w-full flex-col items-center justify-center py-10"
        >
          <div className="w-full max-w-md">{children}</div>
        </main>
        {visual ? (
          <div
            data-slot="auth-split-screen-visual"
            data-visible-from="lg"
            aria-hidden="true"
            className="hidden w-full items-center justify-center lg:flex"
          >
            <div className="bg-muted relative mb-8 flex aspect-[4/5] w-full max-w-xl items-center justify-center overflow-hidden rounded-2xl xl:max-w-[calc((100svh-9rem)*4/5)]">
              {visual}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export { AuthSplitScreen, type AuthSplitScreenProps }
