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
})
