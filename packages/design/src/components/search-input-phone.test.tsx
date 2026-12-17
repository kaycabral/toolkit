import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { AppBarSlot, AppBarSlotProvider } from './app-bar'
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
      <AppBarSlot />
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
    expect(button.closest('[data-slot=app-bar-actions]')).not.toBeNull()
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
  })

  it('opens the field at the bottom, searches as you type, and the X clears and closes', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    render(<Harness onSearch={onSearch} />)
    await user.click(await screen.findByRole('button', { name: 'Buscar por nome…' }))
    const field = screen.getByRole('searchbox')
    expect(field.closest('[data-slot=phone-search-bar]')).not.toBeNull()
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
    const bar = (await screen.findByRole('searchbox')).closest<HTMLElement>(
      '[data-slot=phone-search-bar]',
    )
    expect(bar).toHaveStyle({ bottom: '0px' })
    keyboard.open(300)
    expect(bar).toHaveStyle({ bottom: '300px' })
  })
})
