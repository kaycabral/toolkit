/** @vitest-environment jsdom */
import { render } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { WebAnalytics } from './analytics'
import { currentArrival } from './attribution'

vi.mock('@vercel/analytics/next', () => ({ Analytics: () => null }))

beforeEach(() => void vi.useFakeTimers())
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  window.sessionStorage.clear()
})

it('remembers the origin on load, even if the analytics script never runs', () => {
  window.history.replaceState(null, '', '/?utm_source=linkedin&utm_medium=profile')
  render(<WebAnalytics />)
  window.history.replaceState(null, '', '/painel')
  expect(currentArrival()).toMatchObject({ source: 'linkedin', medium: 'profile' })
})

function address(): string {
  return `${window.location.pathname}${window.location.search}${window.location.hash}`
}

it('takes the tags off the address once the router is ready, keeping the rest', () => {
  window.history.replaceState(null, '', '/imoveis?q=casa%20azul&utm_source=linkedin#mapa')
  render(<WebAnalytics />)
  expect(address()).toBe('/imoveis?q=casa%20azul&utm_source=linkedin#mapa')
  vi.runAllTimers()
  expect(address()).toBe('/imoveis?q=casa%20azul#mapa')
  expect(currentArrival()).toMatchObject({ source: 'linkedin' })
})

it('leaves an untagged address and its history entry alone', () => {
  window.history.replaceState(null, '', '/imoveis?q=casa')
  const replace = vi.spyOn(window.history, 'replaceState')
  render(<WebAnalytics />)
  vi.runAllTimers()
  expect(replace).not.toHaveBeenCalled()
})

it('cleans only the listed pages when given', () => {
  window.history.replaceState(null, '', '/signup?utm_source=whatsapp')
  const { unmount } = render(<WebAnalytics cleanUrlOn={['/', '/pricing']} />)
  vi.runAllTimers()
  expect(address()).toBe('/signup?utm_source=whatsapp')
  unmount()
  window.history.replaceState(null, '', '/pricing?utm_source=whatsapp')
  render(<WebAnalytics cleanUrlOn={['/', '/pricing']} />)
  vi.runAllTimers()
  expect(address()).toBe('/pricing')
})
