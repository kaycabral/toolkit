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
  FloatingAction,
} from './app-bar'
import { AppShell } from './app-shell'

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
