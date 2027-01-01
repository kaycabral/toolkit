'use client'

/**
 * Cookieless Vercel Web Analytics with URL redaction. Every page view goes
 * through `redactAnalyticsUrl` before it leaves the browser: query string and
 * fragment are always dropped, and path segments of the listed routes are
 * replaced by their `[placeholder]`. The first page view of a tab also reports
 * where the visit came from, as an `arrival` event, and then the `utm_*` tags
 * leave the address bar.
 */
import { track } from '@vercel/analytics'
import { Analytics, type BeforeSendEvent } from '@vercel/analytics/next'
import { useEffect, useState } from 'react'
import { cleanAddressBar, currentArrival } from './attribution'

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

const REPORTED_KEY = 'cbrl:arrival-reported'

/** True once per tab; with storage blocked, whenever asked. */
function claimReport(): boolean {
  try {
    if (window.sessionStorage.getItem(REPORTED_KEY) !== null) return false
    window.sessionStorage.setItem(REPORTED_KEY, '1')
  } catch {
    return true
  }
  return true
}

/**
 * Wraps a `beforeSend` so the first page view also sends `arrival` with the
 * channel, source and tags of the visit (nothing when they are unknown). It
 * goes out from inside the hook because only then is the redaction surely in
 * place: an event queued earlier could carry the raw URL.
 */
export function withArrivalReport(beforeSend: AnalyticsBeforeSend): AnalyticsBeforeSend {
  let done = false
  return (event) => {
    if (!done && event.type === 'pageview') {
      done = true
      const arrival = currentArrival()
      if (arrival && claimReport()) queueMicrotask(() => track('arrival', arrival))
    }
    return beforeSend(event)
  }
}

export type WebAnalyticsProps = {
  /** Routes whose private ids are replaced by the placeholder, e.g. `'/orders/[id]'`. */
  redactRoutes?: readonly string[]
  /** Runs after the redaction, with the already-redacted event. */
  beforeSend?: AnalyticsBeforeSend
  /**
   * Landing pages whose address loses its `utm_*` tags, e.g. `['/', '/pricing']`.
   * Every page when left out; list them when other pages read the tags themselves.
   */
  cleanUrlOn?: readonly string[]
}

function cleansUrl(pathname: string, pages: readonly string[] | undefined): boolean {
  return pages === undefined || pages.includes(pathname)
}

/**
 * `<Analytics />` from `@vercel/analytics/next` with the URL redaction applied
 * and the `arrival` event (see `@cbrl/next/attribution`).
 */
export function WebAnalytics({ redactRoutes, beforeSend, cleanUrlOn }: WebAnalyticsProps) {
  const [send] = useState(() =>
    withArrivalReport(createAnalyticsBeforeSend(redactRoutes, beforeSend)),
  )
  // Before any client navigation drops the tags or the referrer, and even when
  // a blocker stops the analytics script.
  useEffect(() => void currentArrival(), [])
  // A tick later: the Next.js router takes over `history` in an effect of its
  // own, and a change made before that would be undone. Landing page only.
  const [pages] = useState(cleanUrlOn)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (cleansUrl(window.location.pathname, pages)) cleanAddressBar()
    })
    return () => clearTimeout(timer)
  }, [pages])
  return <Analytics beforeSend={send} />
}
