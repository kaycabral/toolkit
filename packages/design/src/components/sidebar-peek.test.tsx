import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './dropdown-menu'
import { SidebarContent, SidebarFooter, SidebarProvider, useSidebar } from './sidebar'
import {
  AppToolbar,
  hasOpenPopup,
  isInsidePeek,
  PeekSidebar,
  SidebarPeekProvider,
  useSidebarPeek,
} from './sidebar-peek'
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
            <SidebarFooter>
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger>Conta</DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem>Sair</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarFooter>
          </PeekSidebar>
          <Probe />
          <p>conteúdo</p>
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

  it('keeps a peek with an open menu until a click lands outside', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<Shell />)
    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Mostrar barra lateral' }))
    await user.click(screen.getByRole('button', { name: 'Conta' }))
    expect(screen.getByRole('menuitem', { name: 'Sair' })).toBeInTheDocument()

    fireEvent.mouseLeave(screen.getByText('nav'))
    await wait(400)
    expect(status()).toHaveTextContent('collapsed peeking')

    // A click in the open menu keeps it; one outside both closes the peek.
    fireEvent.pointerDown(screen.getByRole('menuitem', { name: 'Sair' }))
    expect(status()).toHaveTextContent('collapsed peeking')
    fireEvent.pointerDown(screen.getByText('nav'))
    expect(status()).toHaveTextContent('collapsed peeking')
    fireEvent.pointerDown(document)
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

  it('disables back/forward when the browser history has nowhere to go', () => {
    vi.useRealTimers()
    const listeners = new Set<() => void>()
    const navigation = {
      canGoBack: false,
      canGoForward: false,
      addEventListener: (_: string, listener: () => void) => listeners.add(listener),
      removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
    }
    Object.defineProperty(window, 'navigation', { configurable: true, value: navigation })
    try {
      render(<Shell defaultOpen />)
      expect(screen.getByRole('button', { name: 'Voltar' })).toBeDisabled()
      expect(screen.getByRole('button', { name: 'Avançar' })).toBeDisabled()

      // A navigation (e.g. a router push) makes going back possible.
      navigation.canGoBack = true
      act(() => listeners.forEach((listener) => listener()))
      expect(screen.getByRole('button', { name: 'Voltar' })).toBeEnabled()
      expect(screen.getByRole('button', { name: 'Avançar' })).toBeDisabled()

      // After going back, forward becomes possible too.
      navigation.canGoForward = true
      act(() => listeners.forEach((listener) => listener()))
      expect(screen.getByRole('button', { name: 'Avançar' })).toBeEnabled()
    } finally {
      Reflect.deleteProperty(window, 'navigation')
    }
  })

  it('keeps back/forward enabled in the server render (the browser decides once hydrated)', () => {
    vi.useRealTimers()
    const view = renderToString(
      <TooltipProvider>
        <SidebarProvider>
          <SidebarPeekProvider>
            <AppToolbar />
          </SidebarPeekProvider>
        </SidebarProvider>
      </TooltipProvider>,
    )
    expect(view).toContain('aria-label="Voltar"')
    expect(view).not.toMatch(/\sdisabled=""/)
  })

  it('keeps app-provided back/forward enabled', () => {
    vi.useRealTimers()
    const navigation = {
      canGoBack: false,
      canGoForward: false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }
    Object.defineProperty(window, 'navigation', { configurable: true, value: navigation })
    try {
      render(
        <TooltipProvider>
          <SidebarProvider>
            <SidebarPeekProvider>
              <AppToolbar onBack={() => undefined} onForward={() => undefined} />
            </SidebarPeekProvider>
          </SidebarProvider>
        </TooltipProvider>,
      )
      expect(screen.getByRole('button', { name: 'Voltar' })).toBeEnabled()
      expect(screen.getByRole('button', { name: 'Avançar' })).toBeEnabled()
    } finally {
      Reflect.deleteProperty(window, 'navigation')
    }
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

  it('tells open popups and clicks inside the peek, with or without a container', () => {
    vi.useRealTimers()
    const box = document.createElement('div')
    const inside = document.createElement('button')
    box.append(inside)
    expect(hasOpenPopup(null)).toBe(false)
    expect(hasOpenPopup(box)).toBe(false)
    inside.dataset.state = 'open'
    expect(hasOpenPopup(box)).toBe(true)
    expect(isInsidePeek(inside, box)).toBe(true)
    expect(isInsidePeek(inside, null)).toBe(false)
    expect(isInsidePeek(null, box)).toBe(false)
  })
})
