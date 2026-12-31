import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CalendarDays, Plus, SlidersHorizontal } from 'lucide-react'
import { Activity } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  AppBarActions,
  AppBarButton,
  AppBarSlot,
  AppBarSlotProvider,
  BottomActions,
  FloatingAction,
  FloatingActionSlot,
} from './app-bar'
import { AppShell } from './app-shell'
import { EmptyState } from './empty-state'

const setWidth = (value: number) =>
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value })

function Page() {
  return (
    <main>
      <AppBarActions>
        <AppBarButton aria-label="Filtros">
          <SlidersHorizontal />
        </AppBarButton>
      </AppBarActions>
      <FloatingAction>
        <Plus /> Nova transação
      </FloatingAction>
    </main>
  )
}

function renderShell() {
  return render(
    <AppShell
      sections={[
        { label: '', items: [{ href: '/a', label: 'A', icon: CalendarDays, match: 'exact' }] },
      ]}
      pathname="/a"
      renderNavLink={(item, { children }) => <a href={item.href}>{children}</a>}
    >
      <Page />
    </AppShell>,
  )
}

describe('app bar on phones', () => {
  beforeEach(() => setWidth(400))
  afterEach(() => setWidth(1024))

  it('puts the page actions on the right of the app bar', () => {
    renderShell()
    const bar = screen.getByRole('banner')
    expect(within(bar).getByRole('button', { name: 'Filtros' })).toBeVisible()
  })

  it('floats the create action as a pill', async () => {
    const onClick = vi.fn()
    render(<FloatingAction onClick={onClick}>Novo</FloatingAction>)
    const pill = screen.getByRole('button', { name: 'Novo' })
    expect(pill).toHaveClass('fixed', 'rounded-full', 'md:hidden')
    await userEvent.setup().click(pill)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('anchors the pill to the shell, out of the page', () => {
    renderShell()
    const pill = screen.getByRole('button', { name: 'Nova transação' })
    expect(pill).toHaveClass('absolute')
    expect(pill).not.toHaveClass('fixed')
    expect(screen.getByRole('main')).not.toContainElement(pill)
  })

  it('keeps the pill of a card or dialog section where it was rendered', () => {
    render(
      <AppBarSlotProvider>
        <div role="dialog" aria-label="Seção">
          <FloatingAction>Novo</FloatingAction>
        </div>
        <FloatingActionSlot />
      </AppBarSlotProvider>,
    )
    expect(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Novo' }),
    ).toBeInTheDocument()
  })

  it('draws the icon alone, round, with size icon', () => {
    render(
      <FloatingAction size="icon" aria-label="Novo">
        <Plus />
      </FloatingAction>,
    )
    expect(screen.getByRole('button', { name: 'Novo' })).toHaveClass('w-11', 'px-0')
  })

  it('gathers the tools of the screen in a pill at the bottom, not in the app bar', async () => {
    render(
      <AppBarSlotProvider>
        <header aria-label="App bar">
          <AppBarSlot />
        </header>
        <main>
          <BottomActions label="Ferramentas">
            <AppBarActions>
              <AppBarButton aria-label="Filtros">
                <SlidersHorizontal />
              </AppBarButton>
            </AppBarActions>
          </BottomActions>
        </main>
        <FloatingActionSlot />
      </AppBarSlotProvider>,
    )
    const button = await screen.findByRole('button', { name: 'Filtros' })
    expect(screen.getByRole('banner', { name: 'App bar' })).not.toContainElement(button)
    expect(screen.getByRole('main')).not.toContainElement(button)
    expect(screen.getByRole('group', { name: 'Ferramentas' })).toHaveClass(
      'absolute',
      'bottom-safe',
    )
  })

  it('pins the bottom pill to the screen outside a shell', async () => {
    render(
      <BottomActions label="Ferramentas">
        <AppBarActions>
          <AppBarButton aria-label="Filtros" />
        </AppBarActions>
      </BottomActions>,
    )
    const button = await screen.findByRole('button', { name: 'Filtros' })
    expect(button).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Ferramentas' })).toHaveClass('fixed')
  })

  it('renders the app links with asChild', () => {
    render(
      <>
        <AppBarButton asChild>
          <a href="/f">Filtros</a>
        </AppBarButton>
        <FloatingAction asChild>
          <a href="/n">Novo</a>
        </FloatingAction>
      </>,
    )
    expect(screen.getByRole('link', { name: 'Filtros' })).toHaveAttribute(
      'data-slot',
      'app-bar-button',
    )
    expect(screen.getByRole('link', { name: 'Novo' })).toHaveClass('fixed')
    expect(screen.getByRole('link', { name: 'Novo' })).not.toHaveAttribute('type')
  })

  it('has no accessibility violations', async () => {
    const { container } = renderShell()
    await expectNoA11yViolations(container)
  })
})

describe('app bar on desktop', () => {
  it('renders no page actions without the phone app bar', () => {
    setWidth(1024)
    renderShell()
    expect(screen.queryByRole('button', { name: 'Filtros' })).not.toBeInTheDocument()
  })

  it('keeps the floating action to phones', () => {
    setWidth(1024)
    render(<FloatingAction>Novo</FloatingAction>)
    expect(screen.queryByRole('button', { name: 'Novo' })).not.toBeInTheDocument()
  })

  it('keeps the bottom pill to phones', () => {
    setWidth(1024)
    render(<BottomActions label="Ferramentas">dentro</BottomActions>)
    expect(screen.queryByText('dentro')).not.toBeInTheDocument()
  })

  it('renders nothing outside the shell', () => {
    render(
      <AppBarActions>
        <span>fora</span>
      </AppBarActions>,
    )
    expect(screen.queryByText('fora')).not.toBeInTheDocument()
  })

  it('marks an active button with the interactive blue, no dot', () => {
    render(
      <AppBarButton aria-label="Filtros (1)" indicator>
        <SlidersHorizontal />
      </AppBarButton>,
    )
    const button = screen.getByRole('button', { name: 'Filtros (1)' })
    expect(button).toHaveAttribute('data-indicator', 'true')
    expect(button.className).toContain('data-indicator:text-interactive')
    expect(screen.queryByTestId('app-bar-button-indicator')).not.toBeInTheDocument()
  })
})

describe('AppBarActions in a hidden route', () => {
  function Shell({ mode }: { mode: 'visible' | 'hidden' }) {
    return (
      <AppBarSlotProvider>
        <AppBarSlot />
        <Activity mode={mode}>
          <AppBarActions>
            <AppBarButton aria-label="Filtros">
              <SlidersHorizontal />
            </AppBarButton>
          </AppBarActions>
        </Activity>
      </AppBarSlotProvider>
    )
  }

  it('leaves the pill while React keeps its route hidden, so no blank pill is left', async () => {
    const { rerender } = render(<Shell mode="visible" />)
    expect(await screen.findByRole('button', { name: 'Filtros' })).toBeInTheDocument()
    rerender(<Shell mode="hidden" />)
    await waitFor(() => expect(screen.queryByLabelText('Filtros')).not.toBeInTheDocument())
    rerender(<Shell mode="visible" />)
    expect(await screen.findByRole('button', { name: 'Filtros' })).toBeInTheDocument()
  })
})

describe('FloatingAction in a hidden route', () => {
  beforeEach(() => setWidth(400))
  afterEach(() => setWidth(1024))

  function Shell({ route }: { route: 'agenda' | 'clientes' }) {
    return (
      <AppBarSlotProvider>
        <Activity mode={route === 'agenda' ? 'visible' : 'hidden'}>
          <FloatingAction>Novo agendamento</FloatingAction>
        </Activity>
        <Activity mode={route === 'clientes' ? 'visible' : 'hidden'}>
          <EmptyState title="Nenhum cliente" action={{ label: 'Novo cliente', onClick: vi.fn() }} />
        </Activity>
        <FloatingActionSlot />
      </AppBarSlotProvider>
    )
  }

  // An `EmptyState` holds its pill back while the document has a page's own
  // one, so a hidden route's pill must be gone, not just invisible.
  it('leaves the document with its route and comes back with it', async () => {
    const { rerender } = render(<Shell route="agenda" />)
    expect(await screen.findByText('Novo agendamento')).toBeInTheDocument()
    rerender(<Shell route="clientes" />)
    await waitFor(() => expect(screen.queryByText('Novo agendamento')).not.toBeInTheDocument())
    expect(screen.getAllByRole('button', { name: 'Novo cliente' })).toHaveLength(2)
    rerender(<Shell route="agenda" />)
    expect(await screen.findByText('Novo agendamento')).toBeInTheDocument()
  })

  it('takes the bottom pill along', async () => {
    const page = (mode: 'visible' | 'hidden') => (
      <Activity mode={mode}>
        <BottomActions label="Ferramentas">
          <span />
        </BottomActions>
      </Activity>
    )
    const { rerender } = render(page('visible'))
    expect(await screen.findByRole('group', { name: 'Ferramentas' })).toBeInTheDocument()
    rerender(page('hidden'))
    await waitFor(() => expect(screen.queryByLabelText('Ferramentas')).not.toBeInTheDocument())
  })
})
