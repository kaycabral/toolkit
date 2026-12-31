import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { AppBarActions, AppBarSlot, AppBarSlotProvider } from './app-bar'
import { ToolbarSearch } from './search-input'

/** A phone: `(width < 48rem)` matches, nothing hovers. */
function stubPhone() {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(width < 48rem)',
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }))
}

type Listener = () => void
function stubKeyboard() {
  const listeners = new Set<Listener>()
  const viewport = {
    height: window.innerHeight,
    offsetTop: 0,
    addEventListener: (_: string, l: Listener) => listeners.add(l),
    removeEventListener: (_: string, l: Listener) => listeners.delete(l),
  }
  vi.stubGlobal('visualViewport', viewport)
  return {
    open(height: number) {
      viewport.height = window.innerHeight - height
      act(() => listeners.forEach((l) => l()))
    },
  }
}

function Harness({
  initial = '',
  onSearch = () => {},
}: {
  initial?: string
  onSearch?: (v: string) => void
}) {
  const [value, setValue] = React.useState(initial)
  return (
    <AppBarSlotProvider>
      <header aria-label="App bar">
        <AppBarSlot />
      </header>
      <ToolbarSearch
        value={value}
        placeholder="Buscar por nome…"
        delay={10_000}
        onSearch={(next) => {
          setValue(next)
          onSearch(next)
        }}
      />
    </AppBarSlotProvider>
  )
}

describe('ToolbarSearch on phones', () => {
  beforeEach(stubPhone)
  afterEach(() => vi.unstubAllGlobals())

  it('puts a magnifier in the app bar pill and no field on the page', async () => {
    render(<Harness />)
    const button = await screen.findByRole('button', { name: 'Buscar por nome…' })
    expect(within(screen.getByRole('banner', { name: 'App bar' })).getByRole('button')).toBe(button)
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
  })

  it('opens the field at the bottom, searches as you type, and the X clears and closes', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    render(<Harness onSearch={onSearch} />)
    await user.click(await screen.findByRole('button', { name: 'Buscar por nome…' }))
    const field = screen.getByRole('searchbox')
    expect(within(screen.getByRole('search')).getByRole('searchbox')).toBe(field)
    await user.type(field, 'ana{Enter}')
    await waitFor(() => expect(onSearch).toHaveBeenLastCalledWith('ana'))
    expect(screen.getByRole('button', { name: 'Buscar por nome…' })).toHaveAttribute(
      'data-indicator',
    )
    await user.click(screen.getByRole('button', { name: 'Fechar buscar por nome…' }))
    expect(onSearch).toHaveBeenLastCalledWith('')
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
  })

  it('stays open while a query is applied and rides above the keyboard', async () => {
    const keyboard = stubKeyboard()
    render(<Harness initial="ana" />)
    await screen.findByRole('searchbox')
    const bar = screen.getByRole('search')
    expect(bar).toHaveStyle({ bottom: '0px' })
    keyboard.open(300)
    expect(bar).toHaveStyle({ bottom: '300px' })
  })

  it('as a mode of the screen, is just the field with its actions, and the X only closes', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    const onClose = vi.fn()
    render(
      <AppBarSlotProvider>
        <header aria-label="App bar">
          <AppBarSlot />
        </header>
        <ToolbarSearch
          value=""
          label="Buscar"
          focusOnOpen
          onSearch={onSearch}
          onClose={onClose}
          actions={
            <AppBarActions>
              <button type="button">Filtros</button>
            </AppBarActions>
          }
        />
      </AppBarSlotProvider>,
    )
    const bar = await screen.findByRole('search')
    expect(within(bar).getByRole('searchbox')).toHaveFocus()
    expect(within(bar).getByRole('button', { name: 'Filtros' })).toBeInTheDocument()
    expect(screen.getByRole('banner', { name: 'App bar' })).toHaveTextContent('')
    await user.type(screen.getByRole('searchbox'), 'ana')
    await user.click(screen.getByRole('button', { name: 'Fechar buscar' }))
    expect(onClose).toHaveBeenCalledOnce()
    expect(onSearch).not.toHaveBeenCalledWith('')
  })
})
