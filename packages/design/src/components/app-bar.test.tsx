import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CalendarDays, Plus, SlidersHorizontal } from 'lucide-react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { AppBarActions, AppBarButton, FloatingAction } from './app-bar'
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
    const { container } = renderShell()
    const bar = container.querySelector('[data-slot="mobile-header"]')
    expect(bar).not.toBeNull()
    expect(within(bar as HTMLElement).getByRole('button', { name: 'Filtros' })).toBeVisible()
  })

  it('floats the create action as a pill', async () => {
    const onClick = vi.fn()
    render(<FloatingAction onClick={onClick}>Novo</FloatingAction>)
    const pill = screen.getByRole('button', { name: 'Novo' })
    expect(pill).toHaveClass('fixed', 'rounded-full', 'md:hidden')
    await userEvent.setup().click(pill)
    expect(onClick).toHaveBeenCalledOnce()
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
})
