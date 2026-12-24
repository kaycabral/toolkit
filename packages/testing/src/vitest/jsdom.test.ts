/**
 * @vitest-environment jsdom
 */
import { beforeEach, describe, expect, it } from 'vitest'

import { installJsdomPolyfills, matchesWidthQuery } from './jsdom'

const proto = Element.prototype

beforeEach(() => {
  Reflect.deleteProperty(globalThis, 'ResizeObserver')
  Reflect.deleteProperty(globalThis, 'matchMedia')
  Reflect.deleteProperty(proto, 'scrollIntoView')
  Reflect.deleteProperty(proto, 'hasPointerCapture')
  Reflect.deleteProperty(proto, 'setPointerCapture')
  Reflect.deleteProperty(proto, 'releasePointerCapture')
})

describe('installJsdomPolyfills', () => {
  it('stubs the APIs jsdom lacks', () => {
    installJsdomPolyfills()
    const observer = new ResizeObserver(() => {})
    observer.observe(document.body)
    observer.unobserve(document.body)
    observer.disconnect()

    const query = matchMedia('(prefers-color-scheme: dark)')
    expect(query).toMatchObject({ matches: false, media: '(prefers-color-scheme: dark)' })
    query.addEventListener('change', () => {})
    query.removeEventListener('change', () => {})
    query.addListener(() => {})
    query.removeListener(() => {})
    expect(query.dispatchEvent(new Event('change'))).toBe(false)

    const el = document.createElement('div')
    el.scrollIntoView()
    el.setPointerCapture(1)
    el.releasePointerCapture(1)
    expect(el.hasPointerCapture(1)).toBe(false)
  })

  it('keeps existing implementations of the fill-only stubs', () => {
    const existing = () => {}
    proto.scrollIntoView = existing
    installJsdomPolyfills()
    const observer = globalThis.ResizeObserver
    installJsdomPolyfills()
    expect(Reflect.get(proto, 'scrollIntoView')).toBe(existing)
    expect(globalThis.ResizeObserver).toBe(observer)
  })

  it('overrides native matchMedia so width queries follow innerWidth', () => {
    globalThis.matchMedia = () => {
      throw new Error('native')
    }
    installJsdomPolyfills()
    window.innerWidth = 500
    expect(matchMedia('(width < 48rem)').matches).toBe(true)
    window.innerWidth = 1024
    expect(matchMedia('(width < 48rem)').matches).toBe(false)
  })

  it('overrides native pointer capture with a no-op', () => {
    const fail = () => {
      throw new Error('NotFoundError')
    }
    proto.setPointerCapture = fail
    proto.releasePointerCapture = fail
    proto.hasPointerCapture = () => true
    installJsdomPolyfills()
    const el = document.createElement('div')
    expect(() => el.setPointerCapture(7)).not.toThrow()
    expect(() => el.releasePointerCapture(7)).not.toThrow()
    expect(el.hasPointerCapture(7)).toBe(false)
  })
})

describe('matchesWidthQuery', () => {
  it.each([
    ['(width < 48rem)', 767, true],
    ['(width < 48rem)', 767.5, true],
    ['(width < 48rem)', 768, false],
    ['(width >= 48rem)', 768, true],
    ['(width > 48rem)', 768, false],
    ['(width <= 768px)', 768, true],
    ['(max-width: 767px)', 767.5, false],
    ['(min-width: 640px) and (max-width: 1023px)', 800, true],
    ['(min-width: 640px) and (max-width: 1023px)', 1024, false],
    ['screen and (min-width: 40em)', 640, true],
  ])('%s at %spx → %s', (query, width, expected) => {
    expect(matchesWidthQuery(query, width)).toBe(expected)
  })

  it('never matches a non-width feature, alone or mixed in', () => {
    expect(matchesWidthQuery('(prefers-color-scheme: dark)', 1024)).toBe(false)
    expect(matchesWidthQuery('(min-width: 0px) and (hover: hover)', 1024)).toBe(false)
  })

  it('makes the installed stub follow window.innerWidth', () => {
    installJsdomPolyfills()
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 500 })
    expect(matchMedia('(width < 48rem)').matches).toBe(true)
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 1024 })
    expect(matchMedia('(width < 48rem)').matches).toBe(false)
  })
})
