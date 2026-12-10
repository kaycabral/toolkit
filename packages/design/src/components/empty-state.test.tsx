import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { EmptyState } from './empty-state'

describe('EmptyState', () => {
  it('inline placement renders a link action, with its icon, or a slot', () => {
    const Icon = () => <svg role="img" aria-label="ícone" />
    const { unmount } = render(
      <EmptyState
        title="Vazio"
        actionPlacement="inline"
        action={{ label: 'Abrir', href: '/x', icon: Icon }}
      />,
    )
    expect(screen.getAllByRole('link', { name: /Abrir/ })).toHaveLength(1)
    expect(screen.getByRole('img', { name: 'ícone' })).toBeInTheDocument()
    unmount()
    render(<EmptyState title="Vazio" actionPlacement="inline" actionSlot={<a href="/y">Ir</a>} />)
    expect(screen.getAllByRole('link', { name: 'Ir' })).toHaveLength(1)
  })

  it('inline placement without an action renders no button', () => {
    render(<EmptyState title="Vazio" actionPlacement="inline" />)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('inline placement keeps one button on every screen, no floating pill', () => {
    const onClick = vi.fn()
    render(
      <EmptyState
        title="Relatórios são do Pro"
        actionPlacement="inline"
        action={{ label: 'Fazer upgrade', onClick }}
      />,
    )
    const buttons = screen.getAllByRole('button', { name: 'Fazer upgrade' })
    expect(buttons).toHaveLength(1)
    expect(buttons[0]?.className).not.toContain('max-md:hidden')
    expect(buttons[0]).not.toHaveAttribute('data-slot', 'floating-action')
    buttons[0]?.click()
    expect(onClick).toHaveBeenCalled()
  })

  it('renders the title and nothing optional by default', () => {
    render(<EmptyState title="Nenhuma unidade cadastrada" />)
    expect(screen.getByText('Nenhuma unidade cadastrada')).toBeInTheDocument()
    // No description, no icon, no button when only a title is given.
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('renders the description and icon when provided', () => {
    render(
      <EmptyState
        title="Nenhum serviço"
        description="Cadastre seu primeiro serviço para começar a agendar."
        icon={<svg role="img" aria-label="Ícone de serviço" />}
      />,
    )
    expect(
      screen.getByText('Cadastre seu primeiro serviço para começar a agendar.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Ícone de serviço' })).toBeInTheDocument()
  })

  it('renders a link CTA when action.href is set', () => {
    render(
      <EmptyState
        title="Nenhuma unidade"
        action={{ label: 'Criar unidade', href: '/units/new' }}
      />,
    )
    const link = screen.getByRole('link', { name: 'Criar unidade' })
    expect(link).toHaveAttribute('href', '/units/new')
  })

  it('fires onClick when action.onClick is set', async () => {
    const onClick = vi.fn()
    render(<EmptyState title="Nenhum cliente" action={{ label: 'Novo cliente', onClick }} />)
    await userEvent.click(screen.getByRole('button', { name: 'Novo cliente' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('renders a custom action slot (e.g. a framework Link) over action', () => {
    render(
      <EmptyState
        title="Nenhum plano"
        actionSlot={<a href="/plans/new">Criar plano</a>}
        action={{ label: 'ignored', href: '/ignored' }}
      />,
    )
    const link = screen.getByRole('link', { name: 'Criar plano' })
    expect(link).toHaveAttribute('href', '/plans/new')
    expect(screen.queryByText('ignored')).not.toBeInTheDocument()
  })

  it('has no accessibility violations in its richest form', async () => {
    const { container } = render(
      <EmptyState
        title="Nenhum serviço"
        description="Cadastre seu primeiro serviço para começar a agendar."
        icon={<svg aria-hidden="true" />}
        action={{ label: 'Criar serviço', href: '/services/new' }}
      />,
    )
    await expectNoA11yViolations(container)
  })

  describe('on phones', () => {
    const width = window.innerWidth
    afterEach(() => {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: width,
      })
    })

    it('floats a custom action slot, which it cannot read', async () => {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: 390,
      })
      render(<EmptyState title="Vazio" actionSlot={<a href="/novo">Novo item</a>} />)
      expect(await screen.findAllByRole('link', { name: 'Novo item' })).toHaveLength(2)
    })

    it('keeps a non-creation action (retry) inline, with no "+" pill', async () => {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: 390,
      })
      render(<EmptyState title="Falhou" action={{ label: 'Tentar de novo', onClick: () => {} }} />)
      const buttons = await screen.findAllByRole('button', { name: 'Tentar de novo' })
      expect(buttons).toHaveLength(1)
      expect(buttons[0]).not.toHaveAttribute('data-slot', 'floating-action')
    })

    it('still floats a retry when asked explicitly', async () => {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: 390,
      })
      render(
        <EmptyState
          title="Falhou"
          actionPlacement="floating"
          action={{ label: 'Tentar de novo', onClick: () => {} }}
        />,
      )
      expect(await screen.findAllByRole('button', { name: 'Tentar de novo' })).toHaveLength(2)
    })

    it('marks a deduced placement, so a card or dialog keeps the action inline', () => {
      render(
        <EmptyState
          role="region"
          aria-label="Vazio"
          title="Vazio"
          action={{ label: 'Criar', onClick: () => {} }}
        />,
      )
      expect(screen.getByRole('region', { name: 'Vazio' })).toHaveAttribute('data-auto-placement')
    })

    it('moves the action to the floating pill', async () => {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: 390,
      })
      const onClick = vi.fn()
      render(<EmptyState title="Nenhum cliente" action={{ label: 'Novo cliente', onClick }} />)
      // Desktop button (hidden on phones by CSS) + the floating pill.
      const buttons = await screen.findAllByRole('button', { name: 'Novo cliente' })
      expect(buttons).toHaveLength(2)
      const floating = buttons.find((b) => b.dataset.slot === 'floating-action')
      expect(floating).toHaveAttribute('data-empty-action')
      if (floating) await userEvent.click(floating)
      expect(onClick).toHaveBeenCalledOnce()
    })

    it('draws the create icon on the floating pill, as the page header does', async () => {
      const CustomIcon = ({ className }: { className?: string }) => (
        <svg data-icon="custom" className={className} />
      )
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: 390,
      })
      const { rerender } = render(
        <EmptyState title="Nenhum cliente" action={{ label: 'Novo cliente', href: '/new' }} />,
      )
      const pill = () =>
        screen
          .getAllByRole('link', { name: 'Novo cliente' })
          .find((l) => l.dataset.slot === 'floating-action')
      await screen.findAllByRole('link', { name: 'Novo cliente' })
      expect(pill()).toContainHTML('lucide-plus')
      rerender(
        <EmptyState
          title="Nenhum cliente"
          action={{ label: 'Novo cliente', href: '/new', icon: CustomIcon }}
        />,
      )
      expect(pill()).toContainHTML('data-icon="custom"')
      expect(pill()).not.toContainHTML('lucide-plus')
    })
  })
})
