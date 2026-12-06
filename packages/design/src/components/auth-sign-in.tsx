import type * as React from 'react'

import { cn } from '../lib/cn'
import { Card, CardContent } from './card'
import { Typography } from './typography'

type AuthPanelProps = Omit<React.ComponentProps<'div'>, 'title'> & {
  /** Greeting rendered as the page heading, e.g. "Entre na sua conta". */
  title: React.ReactNode
  /** Supporting line under the heading. Alone, it shows at every width. */
  description?: React.ReactNode
  /**
   * Longer supporting line for `md` up. When given, `description` becomes the
   * narrow-screen copy and this one replaces it from `md`.
   */
  descriptionWide?: React.ReactNode
}

/**
 * Entry column of a sign-in screen: a centered greeting above the sign-in card.
 * Pairs with `AuthSplitScreen` (as its children) and `AuthCard`.
 */
function AuthPanel({
  title,
  description,
  descriptionWide,
  children,
  className,
  ...props
}: AuthPanelProps) {
  return (
    <div data-slot="auth-panel" className={cn('flex flex-col gap-6', className)} {...props}>
      <div className="flex flex-col gap-3 text-center">
        <Typography variant="hero">{title}</Typography>
        {description && descriptionWide ? (
          <>
            <Typography variant="muted" className="md:hidden" data-slot="subtitle-narrow">
              {description}
            </Typography>
            <Typography variant="muted" className="hidden md:block" data-slot="subtitle-wide">
              {descriptionWide}
            </Typography>
          </>
        ) : null}
        {description && !descriptionWide ? (
          <Typography variant="muted" data-slot="subtitle">
            {description}
          </Typography>
        ) : null}
      </div>
      {children}
    </div>
  )
}

type AuthCardProps = React.ComponentProps<typeof Card> & {
  /** Fine print under the sign-in options, usually an `AuthLegalNotice`. */
  footer?: React.ReactNode
}

/**
 * Card holding the sign-in options (social buttons, a `Divider`, an e-mail
 * form) stacked with even spacing, with the legal fine print at the bottom.
 * Purely presentational: the app wires each option to its auth provider.
 */
function AuthCard({ footer, children, className, ...props }: AuthCardProps) {
  return (
    <Card data-slot="auth-card" className={cn('rounded-3xl', className)} {...props}>
      <CardContent className="flex flex-col gap-4">
        {children}
        {footer}
      </CardContent>
    </Card>
  )
}

type AuthLegalLink = (props: {
  href: string
  className: string
  children: React.ReactNode
}) => React.ReactNode

type AuthLegalNoticeProps = {
  /** Product name closing the sentence: "… do {appName}." */
  appName: string
  termsHref: string
  privacyHref: string
  /**
   * Renders each link, so the app can use its router (`next/link`). Defaults to
   * a plain anchor.
   */
  renderLink?: AuthLegalLink
}

const LEGAL_LINK_CLASS = 'text-foreground underline underline-offset-4'

function defaultLegalLink({ href, className, children }: Parameters<AuthLegalLink>[0]) {
  return (
    <a href={href} className={className}>
      {children}
    </a>
  )
}

/** "Ao continuar, você concorda com os Termos de Uso e a Política de Privacidade do …" */
function AuthLegalNotice({
  appName,
  termsHref,
  privacyHref,
  renderLink = defaultLegalLink,
}: AuthLegalNoticeProps) {
  return (
    <p data-slot="auth-legal-notice" className="text-muted-foreground text-caption text-center">
      Ao continuar, você concorda com os{' '}
      {renderLink({ href: termsHref, className: LEGAL_LINK_CLASS, children: 'Termos de Uso' })} e a{' '}
      {renderLink({
        href: privacyHref,
        className: LEGAL_LINK_CLASS,
        children: 'Política de Privacidade',
      })}{' '}
      do {appName}.
    </p>
  )
}

export {
  AuthCard,
  AuthLegalNotice,
  AuthPanel,
  type AuthCardProps,
  type AuthLegalLink,
  type AuthLegalNoticeProps,
  type AuthPanelProps,
}
