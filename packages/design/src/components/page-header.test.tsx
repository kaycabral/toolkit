import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PageHeader, PageHeaderSkeleton } from './page-header'

describe('PageHeader', () => {
  it('renders the title as h1 and nothing optional by default', () => {
    render(<PageHeader title="Imóveis" role="group" aria-label="Cabeçalho" />)
    expect(screen.getByRole('heading', { level: 1, name: 'Imóveis' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Cabeçalho' }).outerHTML).not.toMatch(
      /page-header-(description|actions)/,
    )
  })

  it('renders description and actions', async () => {
    const { container } = render(
      <PageHeader
        title="Imóveis"
        description="Gerencie seus imóveis."
        actions={<button type="button">Novo</button>}
        className="mb-6"
        role="group"
        aria-label="Cabeçalho"
      />,
    )
    expect(screen.getByText('Gerencie seus imóveis.')).toBeInTheDocument()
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
})

describe('PageHeaderSkeleton', () => {
  it('renders title and description bars with custom widths', () => {
    render(
      <PageHeaderSkeleton
        titleWidth="w-24"
        descriptionWidth="w-80"
        role="status"
        aria-label="Carregando"
      />,
    )
    const html = screen.getByRole('status', { name: 'Carregando' }).outerHTML
    expect(html.match(/data-slot="skeleton"/g)).toHaveLength(2)
    expect(html).toMatch(/h-6 md:h-7 w-24/)
    expect(html).toMatch(/mt-1 h-4 md:h-5 w-80/)
  })

  it('hides the description bar when descriptionWidth is null', () => {
    render(<PageHeaderSkeleton descriptionWidth={null} role="status" aria-label="Carregando" />)
    expect(
      screen.getByRole('status', { name: 'Carregando' }).outerHTML.match(/data-slot="skeleton"/g),
    ).toHaveLength(1)
  })
})
