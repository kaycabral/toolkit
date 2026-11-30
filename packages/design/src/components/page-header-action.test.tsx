import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Plus } from 'lucide-react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { PageHeader } from './page-header'

const setWidth = (value: number) =>
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value })

describe('PageHeader primaryAction', () => {
  afterEach(() => setWidth(1024))

  it('is a header button on larger screens, running the callback', async () => {
    const onSelect = vi.fn()
    render(
      <PageHeader
        title="Imóveis"
        primaryAction={{ label: 'Criar imóvel', icon: Plus, onSelect, shortcut: 'N' }}
      />,
    )
    const button = screen.getByRole('button', { name: 'Criar imóvel' })
    expect(button).toHaveAttribute('aria-keyshortcuts', 'N')
    expect(button).toHaveClass('max-md:hidden')
    await userEvent.setup().click(button)
    expect(onSelect).toHaveBeenCalledOnce()
  })

  it('floats the action on phones, through the app link', () => {
    setWidth(390)
    render(
      <PageHeader
        title="Imóveis"
        primaryAction={{
          label: 'Criar imóvel',
          render: (children) => <a href="/painel/imoveis/novo">{children}</a>,
        }}
      />,
    )
    const links = screen.getAllByRole('link', { name: 'Criar imóvel' })
    const pill = links.find((l) => l.dataset.slot === 'floating-action')
    expect(pill).toHaveAttribute('href', '/painel/imoveis/novo')
    expect(links).toHaveLength(2)
  })
})
