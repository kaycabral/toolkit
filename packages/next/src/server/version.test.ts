import { describe, expect, it, vi } from 'vitest'

const connection = vi.hoisted(() => vi.fn(() => Promise.resolve()))
vi.mock('next/server.js', () => ({ connection }))

const { versionRoute } = await import('./version')

describe('versionRoute', () => {
  it('answers the build being served, uncached, after connection()', async () => {
    const response = await versionRoute('abc')()
    expect(connection).toHaveBeenCalled()
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(await response.json()).toEqual({ version: 'abc' })
  })

  it('answers null in a build without a version', async () => {
    for (const version of [undefined, null, '']) {
      expect(await (await versionRoute(version)()).json()).toEqual({ version: null })
    }
  })
})
