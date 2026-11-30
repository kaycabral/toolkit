import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { SidebarContent, SidebarProvider, useSidebar } from './sidebar'
import { AppToolbar, PeekSidebar, SidebarPeekProvider, useSidebarPeek } from './sidebar-peek'
import { TooltipProvider } from './tooltip'

function Probe() {
  const { state } = useSidebar()
  const { peeking } = useSidebarPeek()
  return (
    <p role="status" aria-label="Sidebar">
      {state}
      {peeking ? ' peeking' : ''}
    </p>
  )
}

function Shell({ defaultOpen = false }: { defaultOpen?: boolean }) {
  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={defaultOpen}>
        <SidebarPeekProvider>
          <AppToolbar />
          <PeekSidebar>
            <SidebarContent>nav</SidebarContent>
          </PeekSidebar>
          <Probe />
        </SidebarPeekProvider>
      </SidebarProvider>
    </TooltipProvider>
  )
}

const status = () => screen.getByRole('status', { name: 'Sidebar' })
const wait = async (ms: number) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

describe('sidebar peek', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }))
  afterEach(() => vi.useRealTimers())

  it('peeks while hovering the toggle and closes after the pointer leaves', async () => {
    render(<Shell />)
    const toggle = screen.getByRole('button', { name: 'Mostrar barra lateral' })
    expect(status()).toHaveTextContent(/^collapsed$/)

    fireEvent.mouseEnter(toggle)
    expect(status()).toHaveTextContent('collapsed peeking')
    fireEvent.mouseLeave(toggle)
    // Moving onto the sidebar within the grace keeps it open.
    fireEvent.mouseEnter(screen.getByText('nav'))
    await wait(400)
    expect(status()).toHaveTextContent('collapsed peeking')

    fireEvent.mouseLeave(screen.getByText('nav'))
    await wait(400)
    expect(status()).toHaveTextContent(/^collapsed$/)
  })

  it('peeks from the rail on the left edge', () => {
    render(<Shell />)
    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Alternar barra lateral' }))
    expect(status()).toHaveTextContent('collapsed peeking')
  })

  it('pins on click and the rail collapses the pinned sidebar', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<Shell />)
    await user.click(screen.getByRole('button', { name: 'Mostrar barra lateral' }))
    expect(status()).toHaveTextContent(/^expanded$/)
    // Pinned, hovering the rail does not peek.
    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Alternar barra lateral' }))
    expect(status()).toHaveTextContent(/^expanded$/)

    await user.click(screen.getByRole('button', { name: 'Alternar barra lateral' }))
    expect(status()).toHaveTextContent(/^collapsed$/)
  })

  it('goes back and forward through the history', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => undefined)
    const forward = vi.spyOn(window.history, 'forward').mockImplementation(() => undefined)
    render(<Shell defaultOpen />)
    await user.click(screen.getByRole('button', { name: 'Voltar' }))
    await user.click(screen.getByRole('button', { name: 'Avançar' }))
    expect(back).toHaveBeenCalledOnce()
    expect(forward).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: 'Ocultar barra lateral' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  it('requires the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(() =>
      render(
        <SidebarProvider>
          <AppToolbar />
        </SidebarProvider>,
      ),
    ).toThrow(/SidebarPeekProvider/)
  })

  it('has no a11y violations', async () => {
    vi.useRealTimers()
    const { container } = render(<Shell defaultOpen />)
    await expectNoA11yViolations(container)
  })
})
