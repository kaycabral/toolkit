/** @vitest-environment jsdom */
import { render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { WebAnalytics } from './analytics'
import { currentArrival } from './attribution'

vi.mock('@vercel/analytics/next', () => ({ Analytics: () => null }))

afterEach(() => window.sessionStorage.clear())

it('remembers the origin on load, even if the analytics script never runs', () => {
  window.history.replaceState(null, '', '/?utm_source=linkedin&utm_medium=profile')
  render(<WebAnalytics />)
  window.history.replaceState(null, '', '/painel')
  expect(currentArrival()).toMatchObject({ source: 'linkedin', medium: 'profile' })
})
