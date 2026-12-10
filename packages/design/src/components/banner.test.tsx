import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Banner } from './banner'

describe('Banner', () => {
  it('is a rounded callout by default', () => {
    render(<Banner tone="warning">Aviso</Banner>)
    expect(screen.getByRole('status')).toHaveClass('rounded-lg')
  })

  it('becomes an edge-to-edge bar with `bar`', () => {
    render(
      <Banner tone="destructive" bar>
        Pagamento pendente
      </Banner>,
    )
    const bar = screen.getByRole('status')
    expect(bar).toHaveClass('rounded-none', 'border-x-0', 'border-t-0')
    expect(bar).not.toHaveClass('rounded-lg')
  })

  it('draws the `icon` in its own slot, hidden from assistive tech', () => {
    render(<Banner icon={<svg />}>Aviso</Banner>)
    expect(screen.getByRole('status').innerHTML).toMatch(
      /<span data-slot="banner-icon" aria-hidden="true"[^>]*><svg>/,
    )
  })

  it('lets the bar center its icon', () => {
    render(
      <Banner bar icon={<svg />}>
        Aviso
      </Banner>,
    )
    expect(screen.getByRole('status').innerHTML).toMatch(/banner-icon[^>]*h-auto/)
  })
})
