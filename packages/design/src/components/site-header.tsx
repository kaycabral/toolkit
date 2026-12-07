import type * as React from 'react'

import { cn } from '../lib/cn'
import { AuthSplitScreen } from './auth-split-screen'

/**
 * Width and gutter shared by every public page (landing, pricing, login):
 * the site header, the auth split screen and marketing sections line up on it.
 */
const SITE_CONTAINER = 'mx-auto w-full max-w-7xl px-6'

type SiteHeaderProps = React.ComponentProps<'header'> & {
  /** Brand on the left, usually a `SiteBrand`. */
  brand: React.ReactNode
  /** Navigation or call-to-action buttons on the right. */
  actions?: React.ReactNode
}

/**
 * Sticky top bar of the public pages: brand on the left, actions on the right,
 * 56px tall on the shared site container, translucent over the content.
 */
function SiteHeader({ brand, actions, className, ...props }: SiteHeaderProps) {
  return (
    <header
      data-slot="site-header"
      className={cn(
        'border-border/60 bg-background/80 sticky top-0 z-40 w-full border-b backdrop-blur',
        className,
      )}
      {...props}
    >
      <div className={cn(SITE_CONTAINER, 'flex h-14 items-center justify-between gap-4')}>
        {brand}
        {actions}
      </div>
    </header>
  )
}

type SiteBrandProps = React.ComponentProps<'a'> & {
  /** App icon, sized by the brand (28px). */
  mark: React.ReactNode
}

/** App icon and name linking home, as shown in the `SiteHeader`. */
function SiteBrand({ mark, className, children, ...props }: SiteBrandProps) {
  return (
    <a
      data-slot="site-brand"
      className={cn(
        'flex items-center gap-2 text-lg font-semibold tracking-tight [&>[data-slot=site-brand-mark]>*]:size-7',
        className,
      )}
      {...props}
    >
      <span data-slot="site-brand-mark" className="flex">
        {mark}
      </span>
      {children}
    </a>
  )
}

type AuthLayoutProps = {
  /** Brand on the left of the site header, usually a `SiteBrand`. */
  brand: React.ReactNode
  /** Right side of the site header. */
  headerActions?: React.ReactNode
  /** Decorative panel beside the entry column from `xl` up. */
  visual?: React.ReactNode
  /** The entry column: `AuthPanel` + `AuthCard`. */
  children: React.ReactNode
  /** Rendered under the split screen, e.g. a plans section. */
  after?: React.ReactNode
}

/**
 * Whole sign-in page: the `SiteHeader` over an `AuthSplitScreen` that fills the
 * rest of the viewport on the shared site container. Apps pass only what is
 * theirs (brand, header actions, visual, entry column).
 */
function AuthLayout({ brand, headerActions, visual, children, after }: AuthLayoutProps) {
  return (
    <>
      <SiteHeader brand={brand} actions={headerActions} />
      <AuthSplitScreen
        className="min-h-[calc(100dvh-3.5rem)]"
        containerClassName={SITE_CONTAINER}
        visual={visual}
      >
        {children}
      </AuthSplitScreen>
      {after}
    </>
  )
}

export {
  AuthLayout,
  SITE_CONTAINER,
  SiteBrand,
  SiteHeader,
  type AuthLayoutProps,
  type SiteBrandProps,
  type SiteHeaderProps,
}
