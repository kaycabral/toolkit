import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { CreateTile, CreateTiles } from './create-tiles'
import { DetailHeader } from './detail-header'
import { DropdownMenuItem } from './dropdown-menu'
import { EmptyState } from './empty-state'
import { PageHeader } from './page-header'
import { PageToolbar } from './page-toolbar'

describe('PageToolbar', () => {
  it('renders start and end sides', async () => {
    const { container } = render(
      <PageToolbar start={<span>Todos</span>}>
        <button type="button">Buscar</button>
      </PageToolbar>,
    )
    expect(screen.getByText('Todos')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Buscar' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('omits the end side without children', () => {
    render(<PageToolbar start="Todos" />)
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('PageHeader v2', () => {
  it('renders a display title with tabs and toolbar', () => {
    render(
      <PageHeader
        title="Artefatos"
        titleSize="display"
        tabs={<span>Meus</span>}
        toolbar={<button type="button">Filtrar</button>}
      />,
    )
    expect(screen.getByRole('heading', { name: 'Artefatos' })).toHaveClass('text-display')
    expect(screen.getByText('Meus')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Filtrar' })).toBeInTheDocument()
  })

  it('renders only the toolbar row when just a toolbar is given', () => {
    render(<PageHeader title="X" toolbar={<span>t</span>} />)
    expect(screen.getByText('t')).toBeInTheDocument()
    expect(screen.getByRole('heading')).toHaveClass('text-xl')
  })
})

describe('CreateTiles', () => {
  it('renders tiles as buttons and links', async () => {
    const onClick = vi.fn()
    const { container } = render(
      <CreateTiles label="Crie algo novo">
        <CreateTile icon={<svg />} label="Documentos" color="#1e40af" onClick={onClick} />
        <CreateTile
          icon={<svg />}
          label="Planilha"
          badge="Beta"
          render={(children) => <a href="/new">{children}</a>}
        />
      </CreateTiles>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Documentos' }))
    expect(onClick).toHaveBeenCalled()
    expect(screen.getByRole('link', { name: /Planilha/ })).toHaveAttribute('href', '/new')
    expect(screen.getByText('Beta')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Crie algo novo' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('renders without a label', () => {
    render(
      <CreateTiles>
        <CreateTile icon={<svg />} label="Dados" />
      </CreateTiles>,
    )
    expect(screen.queryByRole('heading')).toBeNull()
  })
})

describe('EmptyState v2', () => {
  it('renders illustration and suggestions', async () => {
    const onSelect = vi.fn()
    const { container } = render(
      <EmptyState
        variant="plain"
        title="Nenhuma tarefa agendada ainda."
        icon={<svg aria-label="ícone" />}
        illustration={<svg aria-label="relógio" role="img" />}
        suggestionsLabel="Modelos"
        suggestions={[
          {
            title: 'Resumo diário',
            description: 'O que precisa da sua atenção',
            icon: <svg />,
            meta: 'Dias úteis às 8:00',
            onSelect,
          },
          { title: 'Resumo semanal' },
        ]}
      />,
    )
    expect(screen.getByRole('img', { name: 'relógio' })).toBeInTheDocument()
    expect(screen.queryByLabelText('ícone')).toBeNull()
    expect(screen.getByRole('list', { name: 'Modelos' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /Resumo diário/ }))
    expect(onSelect).toHaveBeenCalled()
    expect(screen.getByText('Resumo semanal')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('omits an empty suggestion list', () => {
    render(<EmptyState title="Vazio" suggestions={[]} />)
    expect(screen.queryByRole('list')).toBeNull()
  })
})

describe('DetailHeader', () => {
  it('renders the trail, the title menu and actions', async () => {
    const onRename = vi.fn()
    const { container } = render(
      <DetailHeader
        parents={[
          { label: 'Projetos', href: '/projetos' },
          { label: 'Org', render: (children) => <a href="/org">{children}</a> },
          { label: 'Grupo' },
        ]}
        title="Teste 2"
        menu={<DropdownMenuItem onSelect={onRename}>Renomear</DropdownMenuItem>}
        actions={<button type="button">Compartilhar</button>}
      />,
    )
    expect(screen.getByRole('link', { name: 'Projetos' })).toHaveAttribute('href', '/projetos')
    expect(screen.getByRole('link', { name: 'Org' })).toHaveAttribute('href', '/org')
    expect(screen.getByText('Grupo')).toBeInTheDocument()
    await expectNoA11yViolations(container)
    await userEvent.click(screen.getByRole('button', { name: 'Teste 2' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Renomear' }))
    expect(onRename).toHaveBeenCalled()
  })

  it('renders a plain title without menu or actions', () => {
    render(<DetailHeader title="Artefato" />)
    expect(screen.getByText('Artefato')).toHaveAttribute('aria-current', 'page')
    expect(screen.queryByRole('button')).toBeNull()
  })
})
