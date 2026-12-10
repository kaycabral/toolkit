import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PageHeader, PageHeaderSkeleton } from './page-header'

describe('PageHeader', () => {
  it('renders the title as h1 and nothing optional by default', () => {
    render(<PageHeader title="Imóveis" role="group" aria-label="Cabeçalho" />)
    expect(screen.getByRole('heading', { level: 1, name: 'Imóveis' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Cabeçalho' }).outerHTML).not.toMatch(
      /page-header-actions/,
    )
  })

  it('renders the title and actions', async () => {
    const { container } = render(
      <PageHeader
        title="Imóveis"
        actions={<button type="button">Novo</button>}
        className="mb-6"
        role="group"
        aria-label="Cabeçalho"
      />,
    )
    expect(screen.getByRole('button', { name: 'Novo' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Cabeçalho' })).toHaveClass('mb-6')
    await expectNoA11yViolations(container)
  })
})

describe('PageHeader on phones', () => {
  it('draws no box of its own, so hidden pieces add no gap to Main', () => {
    render(
      <PageHeader
        title="Imóveis"
        actions={<button type="button">Filtros</button>}
        primaryAction={{ label: 'Criar', onSelect: () => undefined }}
        role="group"
        aria-label="Cabeçalho"
      />,
    )
    const header = screen.getByRole('group', { name: 'Cabeçalho' })
    expect(header).toHaveClass('max-md:contents')
  })

  it('draws no toolbar row without tabs, so a lone filter leaves no gap', () => {
    render(
      <PageHeader title="Painel" actions={<span>filtro</span>} role="group" aria-label="Cab" />,
    )
    const html = screen.getByRole('group', { name: 'Cab' }).outerHTML
    expect(html).toMatch(/data-slot="page-header-actions"[^>]*max-md:contents/)
  })
})

describe('PageHeaderSkeleton', () => {
  it('renders the title bar with a custom width', () => {
    render(<PageHeaderSkeleton titleWidth="w-24" role="status" aria-label="Carregando" />)
    const html = screen.getByRole('status', { name: 'Carregando' }).outerHTML
    expect(html.match(/data-slot="skeleton"/g)).toHaveLength(1)
    expect(html).toMatch(/h-6 md:h-7 w-24/)
  })

  it('draws the real title and reserves the create action', () => {
    render(<PageHeaderSkeleton title="Imóveis" action role="status" aria-label="Carregando" />)
    expect(screen.getByRole('heading', { level: 1, name: 'Imóveis' })).toBeInTheDocument()
    const html = screen.getByRole('status', { name: 'Carregando' }).outerHTML
    // Only the action is a placeholder; the title is real.
    expect(html.match(/data-slot="skeleton"/g)).toHaveLength(1)
    expect(html).toMatch(/data-part="action"/)
  })
})

describe('PageHeader layout', () => {
  it('keeps a lone create action on the title row', () => {
    render(
      <PageHeader
        role="group"
        aria-label="Cabeçalho"
        title="Leads"
        primaryAction={{ label: 'Novo lead', onSelect: () => {} }}
      />,
    )
    const html = screen.getByRole('group', { name: 'Cabeçalho' }).outerHTML
    expect(html).not.toMatch(/page-header-actions"[^>]*basis-full/)
  })

  it('moves it to the row under the title when there is a toolbar', () => {
    render(
      <PageHeader
        role="group"
        aria-label="Cabeçalho"
        title="Leads"
        toolbar={<button type="button">Filtrar</button>}
        primaryAction={{ label: 'Novo lead', onSelect: () => {} }}
      />,
    )
    expect(screen.getByRole('group', { name: 'Cabeçalho' }).outerHTML).toMatch(
      /page-header-actions"[^>]*basis-full/,
    )
  })

  describe('PageHeaderSkeleton sizes', () => {
    it('follows the display title size, with or without the real title', () => {
      const { unmount } = render(<PageHeaderSkeleton titleSize="display" title="Painel" />)
      expect(screen.getByRole('heading', { level: 1, name: 'Painel' })).toHaveClass('text-display')
      unmount()
      render(<PageHeaderSkeleton titleSize="display" role="status" aria-label="Carregando" />)
      expect(screen.getByRole('status', { name: 'Carregando' }).outerHTML).toMatch(/h-9/)
    })
  })
})
