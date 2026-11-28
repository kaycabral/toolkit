'use client'

/**
 * Cookieless Vercel Web Analytics with URL redaction. Every page view goes
 * through `redactAnalyticsUrl` before it leaves the browser: query string and
 * fragment are always dropped, and path segments of the listed routes are
 * replaced by their `[placeholder]`.
 */
import { Analytics, type BeforeSendEvent } from '@vercel/analytics/next'

export type { BeforeSendEvent }

/** Extra hook run after the redaction; return `null` to drop the event. */
export type AnalyticsBeforeSend = (event: BeforeSendEvent) => BeforeSendEvent | null

function isPlaceholder(part: string): boolean {
  return part.startsWith('[') && part.endsWith(']')
}

function matches(segments: readonly string[], rule: readonly string[]): boolean {
  return (
    segments.length >= rule.length &&
    rule.every((part, index) => isPlaceholder(part) || part === segments[index])
  )
}

function redactPath(pathname: string, routes: readonly string[]): string {
  const segments = pathname.split('/')
  const rule = routes
    .map((route) => route.split('/'))
    .find((candidate) => matches(segments, candidate))
  if (!rule) return pathname
  return segments.map((segment, index) => rule[index] ?? segment).join('/')
}

/**
 * Origin + redacted path: query string and fragment never leave the browser.
 * `routes` are path prefixes like `'/orders/[id]'`; the first match wins, so
 * list static siblings (`'/orders/new'`) before the dynamic rule. Returns
 * `null` for an unparseable URL.
 */
export function redactAnalyticsUrl(url: string, routes: readonly string[] = []): string | null {
  if (!URL.canParse(url)) return null
  const parsed = new URL(url)
  return `${parsed.origin}${redactPath(parsed.pathname, routes)}`
}

/** Builds the `beforeSend` used by `WebAnalytics`: redaction, then `beforeSend`. */
export function createAnalyticsBeforeSend(
  routes: readonly string[] = [],
  beforeSend?: AnalyticsBeforeSend,
): AnalyticsBeforeSend {
  return (event) => {
    const url = redactAnalyticsUrl(event.url, routes)
    if (url === null) return null
    const redacted = { ...event, url }
    return beforeSend ? beforeSend(redacted) : redacted
  }
}

export type WebAnalyticsProps = {
  /** Routes whose private ids are replaced by the placeholder, e.g. `'/orders/[id]'`. */
  redactRoutes?: readonly string[]
  /** Runs after the redaction, with the already-redacted event. */
  beforeSend?: AnalyticsBeforeSend
}

/** `<Analytics />` from `@vercel/analytics/next` with the URL redaction applied. */
export function WebAnalytics({ redactRoutes, beforeSend }: WebAnalyticsProps) {
  return <Analytics beforeSend={createAnalyticsBeforeSend(redactRoutes, beforeSend)} />
}
