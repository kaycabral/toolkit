import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  createAnalyticsBeforeSend,
  redactAnalyticsUrl,
  WebAnalytics,
  withArrivalReport,
} from './analytics'

const track = vi.hoisted(() => vi.fn())
vi.mock('@vercel/analytics', () => ({ track }))

const ORIGIN = 'https://app.example'
const ROUTES = ['/orders/new', '/orders/[id]', '/invites/[orgId]/[inviteId]']

describe('redactAnalyticsUrl', () => {
  it('drops the query string and the fragment', () => {
    expect(redactAnalyticsUrl(`${ORIGIN}/auth/callback?code=abc#x`)).toBe(`${ORIGIN}/auth/callback`)
  })

  it('replaces private ids of listed routes, keeping deeper segments', () => {
    expect(redactAnalyticsUrl(`${ORIGIN}/orders/42/edit?t=1`, ROUTES)).toBe(
      `${ORIGIN}/orders/[id]/edit`,
    )
    expect(redactAnalyticsUrl(`${ORIGIN}/invites/o1/i2`, ROUTES)).toBe(
      `${ORIGIN}/invites/[orgId]/[inviteId]`,
    )
  })

  it('lets static siblings win over the dynamic rule', () => {
    expect(redactAnalyticsUrl(`${ORIGIN}/orders/new`, ROUTES)).toBe(`${ORIGIN}/orders/new`)
  })

  it('leaves unlisted and shorter paths alone', () => {
    expect(redactAnalyticsUrl(`${ORIGIN}/imoveis/casa-azul`, ROUTES)).toBe(
      `${ORIGIN}/imoveis/casa-azul`,
    )
    expect(redactAnalyticsUrl(`${ORIGIN}/orders`, ROUTES)).toBe(`${ORIGIN}/orders`)
  })

  it('returns null for an unparseable url', () => {
    expect(redactAnalyticsUrl('not a url')).toBeNull()
  })
})

describe('createAnalyticsBeforeSend', () => {
  it('rewrites the url and keeps the event type', () => {
    expect(
      createAnalyticsBeforeSend(ROUTES)({ type: 'pageview', url: `${ORIGIN}/orders/9?x=1` }),
    ).toEqual({ type: 'pageview', url: `${ORIGIN}/orders/[id]` })
  })

  it('drops the event when the url cannot be parsed, without calling the hook', () => {
    const hook = vi.fn()
    expect(createAnalyticsBeforeSend([], hook)({ type: 'event', url: '::' })).toBeNull()
    expect(hook).not.toHaveBeenCalled()
  })

  it('hands the redacted event to the extra hook', () => {
    const hook = vi.fn(() => null)
    expect(
      createAnalyticsBeforeSend([], hook)({ type: 'pageview', url: `${ORIGIN}/a?b` }),
    ).toBeNull()
    expect(hook).toHaveBeenCalledWith({ type: 'pageview', url: `${ORIGIN}/a` })
  })
})

describe('WebAnalytics', () => {
  it('renders without markup on the server', () => {
    expect(renderToStaticMarkup(<WebAnalytics redactRoutes={ROUTES} />)).toBe('')
  })
})

describe('withArrivalReport', () => {
  const pageview = { type: 'pageview', url: `${ORIGIN}/?utm_source=linkedin` } as const
  const items = new Map<string, string>()

  function stubBrowser(referrer: string, setItem?: () => never): void {
    vi.stubGlobal('document', { referrer })
    vi.stubGlobal('window', {
      location: { href: `${ORIGIN}/` },
      sessionStorage: {
        getItem: (key: string) => items.get(key) ?? null,
        setItem: setItem ?? ((key: string, value: string) => void items.set(key, value)),
      },
    })
  }

  beforeEach(() => {
    items.clear()
    track.mockClear()
  })
  afterEach(() => vi.unstubAllGlobals())

  it('reports the arrival once per tab, keeping the redaction', async () => {
    stubBrowser('https://chatgpt.com/')
    const send = withArrivalReport(createAnalyticsBeforeSend())
    expect(send(pageview)).toEqual({ type: 'pageview', url: `${ORIGIN}/` })
    send(pageview)
    withArrivalReport(createAnalyticsBeforeSend())(pageview)
    await Promise.resolve()
    expect(track).toHaveBeenCalledTimes(1)
    expect(track).toHaveBeenCalledWith('arrival', {
      channel: 'ai',
      source: 'chatgpt',
      medium: null,
      campaign: null,
    })
  })

  it('reports nothing for a custom event or an unknown origin', async () => {
    stubBrowser('')
    const send = withArrivalReport(createAnalyticsBeforeSend())
    send({ type: 'event', url: `${ORIGIN}/` })
    send(pageview)
    await Promise.resolve()
    expect(track).not.toHaveBeenCalled()
  })

  it('still reports once per page when storage is blocked', async () => {
    stubBrowser('https://github.com/', () => {
      throw new Error('blocked')
    })
    const send = withArrivalReport(createAnalyticsBeforeSend())
    send(pageview)
    send(pageview)
    await Promise.resolve()
    expect(track).toHaveBeenCalledTimes(1)
  })
})
