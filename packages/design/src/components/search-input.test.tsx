import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'

import { SearchInput, ToolbarSearch } from './search-input'

describe('SearchInput', () => {
  it('keeps the browser from suggesting past searches, unless asked', () => {
    const { rerender } = render(<SearchInput aria-label="Buscar" />)
    expect(screen.getByRole('searchbox')).toHaveAttribute('autocomplete', 'off')
    rerender(<SearchInput aria-label="Buscar" autoComplete="on" />)
    expect(screen.getByRole('searchbox')).toHaveAttribute('autocomplete', 'on')
  })

  it('shows no clear button without onClear, nor while empty', () => {
    const { rerender } = render(<SearchInput aria-label="Buscar" defaultValue="x" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    rerender(<SearchInput aria-label="Buscar" value="" onClear={vi.fn()} onChange={vi.fn()} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('clears with a custom label', async () => {
    const onClear = vi.fn()
    render(
      <SearchInput
        aria-label="Buscar"
        value="ana"
        onChange={vi.fn()}
        onClear={onClear}
        clearLabel="Apagar"
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Apagar' }))
    expect(onClear).toHaveBeenCalledOnce()
  })
})

describe('ToolbarSearch', () => {
  it('names itself "Buscar" with no label or placeholder', () => {
    render(<ToolbarSearch value="" onSearch={vi.fn()} />)
    expect(screen.getByRole('search', { name: 'Buscar' })).toBeInTheDocument()
  })

  it('prefers the label over the placeholder', () => {
    render(<ToolbarSearch value="" onSearch={vi.fn()} label="Clientes" placeholder="Nome" />)
    expect(screen.getByRole('search', { name: 'Clientes' })).toBeInTheDocument()
  })

  it('applies at once on Enter, and skips an unchanged query', async () => {
    const onSearch = vi.fn()
    render(<ToolbarSearch value="ana" onSearch={onSearch} delay={10_000} />)
    const box = screen.getByRole('searchbox')
    fireEvent.submit(screen.getByRole('search'))
    expect(onSearch).not.toHaveBeenCalled()
    await userEvent.type(box, ' ')
    fireEvent.submit(screen.getByRole('search'))
    expect(onSearch).not.toHaveBeenCalled()
    await userEvent.type(box, 'x{Enter}')
    expect(onSearch).toHaveBeenCalledExactlyOnceWith('ana x')
  })

  it('stays open on blur while it has text, and between its own controls', async () => {
    render(
      <>
        <ToolbarSearch value="" onSearch={vi.fn()} delay={10_000} />
        <button type="button">fora</button>
      </>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))
    await userEvent.type(screen.getByRole('searchbox'), 'a')
    await userEvent.click(screen.getByRole('button', { name: 'fora' }))
    expect(screen.getByRole('search')).toHaveAttribute('data-open')
  })

  it('keeps the field open when cleared from outside while focused', () => {
    function Harness() {
      const [value, setValue] = React.useState('ana')
      return (
        <>
          <ToolbarSearch value={value} onSearch={vi.fn()} />
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setValue('')}
          >
            limpar
          </button>
        </>
      )
    }
    render(<Harness />)
    screen.getByRole('searchbox').focus()
    fireEvent.click(screen.getByRole('button', { name: 'limpar' }))
    expect(screen.getByRole('search')).toHaveAttribute('data-open')
  })

  it('keeps a space typed after the search fired', () => {
    vi.useFakeTimers()
    function Harness() {
      const [value, setValue] = React.useState('')
      return <ToolbarSearch value={value} onSearch={setValue} />
    }
    render(<Harness />)
    const box = screen.getByRole('searchbox')
    fireEvent.change(box, { target: { value: 'cimento ' } })
    React.act(() => {
      vi.runAllTimers()
    })
    expect(box).toHaveValue('cimento ')
    fireEvent.change(box, { target: { value: 'cimento poty' } })
    React.act(() => {
      vi.runAllTimers()
    })
    expect(box).toHaveValue('cimento poty')
    vi.useRealTimers()
  })

  it('cancels a pending search on unmount', () => {
    vi.useFakeTimers()
    const onSearch = vi.fn()
    const { unmount } = render(<ToolbarSearch value="" onSearch={onSearch} />)
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'a' } })
    unmount()
    vi.runAllTimers()
    expect(onSearch).not.toHaveBeenCalled()
    vi.useRealTimers()
  })
})

describe('ToolbarSearch as a mode of the screen', () => {
  it('stays open while empty, and the X and Esc close it', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<ToolbarSearch value="" label="Buscar" onSearch={vi.fn()} onClose={onClose} />)
    const field = screen.getByRole('searchbox', { name: 'Buscar' })
    await user.click(field)
    await user.click(document.body)
    expect(screen.getByRole('search')).toHaveAttribute('data-open')
    await user.click(screen.getByRole('button', { name: 'Limpar busca' }))
    await user.type(field, '{Escape}')
    expect(onClose).toHaveBeenCalledTimes(2)
  })
})
