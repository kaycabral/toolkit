import { renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { MOBILE_QUERY, useMobileState } from './use-mobile'

function mediaList(matches: boolean): MediaQueryList {
  return {
    matches,
    media: MOBILE_QUERY,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: () => false,
  }
}

afterEach(() => vi.restoreAllMocks())

describe('useMobileState', () => {
  it('asks the same breakpoint the CSS uses: below Tailwind md', () => {
    const spy = vi.spyOn(window, 'matchMedia').mockReturnValue(mediaList(false))
    renderHook(() => useMobileState())
    expect(spy).toHaveBeenCalledWith('(width < 48rem)')
  })

  it('follows the media query, not innerWidth, when the two disagree at the threshold', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 767 })
    vi.spyOn(window, 'matchMedia').mockReturnValue(mediaList(false))
    const { result } = renderHook(() => useMobileState())
    expect(result.current).toBe(false)
  })

  it('reports a phone when the media query matches', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 1024 })
    vi.spyOn(window, 'matchMedia').mockReturnValue(mediaList(true))
    const { result } = renderHook(() => useMobileState())
    expect(result.current).toBe(true)
  })
})
