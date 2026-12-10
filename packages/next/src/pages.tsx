'use client'

/**
 * Error and not-found screens for the App Router, built on @cbrl/design.
 * Client-safe: `error.tsx` and `global-error.tsx` must be Client Components.
 */
import { Button } from '@cbrl/design'
import { CloudOff, SearchX } from 'lucide-react'
import Link from 'next/link'
import type * as React from 'react'

type ScreenProps = {
  icon: React.ReactNode
  title: string
  description: string
  role?: 'alert'
  children: React.ReactNode
}

function Screen({ icon, title, description, role, children }: ScreenProps) {
  return (
    <main className="bg-background text-foreground flex min-h-svh items-center justify-center p-5">
      {/* No box: the same open layout as the DS EmptyState (Claude's empty pages). */}
      <div
        role={role}
        data-slot="page-state"
        className="flex w-full max-w-sm flex-col items-center gap-2 py-16 text-center"
      >
        <div aria-hidden className="text-foreground/80 mb-2 [&_svg]:size-14">
          {icon}
        </div>
        <h1 className="text-base font-medium">{title}</h1>
        <p className="text-muted-foreground text-sm text-balance">{description}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">{children}</div>
      </div>
    </main>
  )
}

export type ErrorPageProps = {
  /** Re-renders the failed segment (`reset`/`unstable_retry` from Next). */
  reset: () => void
  homeHref?: string
  homeLabel?: string
  /** Label of the button that calls `reset`. */
  retryLabel?: string
  title?: string
  description?: string
}

/** Recoverable screen for `app/**\/error.tsx`. */
export function ErrorPage({
  reset,
  homeHref = '/',
  homeLabel = 'Voltar ao início',
  retryLabel = 'Tentar de novo',
  title = 'Algo deu errado por aqui',
  description = 'Não conseguimos carregar esta página agora. Tente de novo em alguns instantes.',
}: ErrorPageProps) {
  return (
    <Screen
      icon={<CloudOff strokeWidth={1.6} />}
      title={title}
      description={description}
      role="alert"
    >
      <Button type="button" onClick={reset}>
        {retryLabel}
      </Button>
      <Button asChild variant="ghost">
        <Link href={homeHref}>{homeLabel}</Link>
      </Button>
    </Screen>
  )
}

export type NotFoundPageProps = {
  homeHref?: string
  homeLabel?: string
  title?: string
  description?: string
}

/** Screen for `app/not-found.tsx`. */
export function NotFoundPage({
  homeHref = '/',
  homeLabel = 'Voltar ao início',
  title = 'Página não encontrada',
  description = 'O endereço pode estar errado ou a página foi removida.',
}: NotFoundPageProps) {
  return (
    <Screen icon={<SearchX strokeWidth={1.6} />} title={title} description={description}>
      <Button asChild>
        <Link href={homeHref}>{homeLabel}</Link>
      </Button>
    </Screen>
  )
}

export type GlobalErrorProps = ErrorPageProps & {
  /** `<html lang>`; defaults to pt-BR. */
  lang?: string
}

/**
 * Root-layout crash screen for `app/global-error.tsx`. It replaces the root
 * layout, so it renders its own `<html>`/`<body>` — import the app's global CSS
 * in that file so tokens still apply. The home link is a plain anchor: a full
 * reload is the safest recovery once the root layout failed.
 */
export function GlobalError({
  reset,
  lang = 'pt-BR',
  homeHref = '/',
  homeLabel = 'Voltar ao início',
  retryLabel = 'Tentar de novo',
  title = 'Algo deu errado',
  description = 'Ocorreu um erro inesperado. Tente de novo ou recarregue a página.',
}: GlobalErrorProps) {
  return (
    <html lang={lang}>
      <body>
        <Screen
          icon={<CloudOff strokeWidth={1.6} />}
          title={title}
          description={description}
          role="alert"
        >
          <Button type="button" onClick={reset}>
            {retryLabel}
          </Button>
          <Button asChild variant="ghost">
            <a href={homeHref}>{homeLabel}</a>
          </Button>
        </Screen>
      </body>
    </html>
  )
}
