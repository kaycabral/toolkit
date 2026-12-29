import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '../components/dropdown-menu'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/select'

function Fields({ disabled, onPointerDown }: { disabled: boolean; onPointerDown: () => void }) {
  return (
    <fieldset disabled={disabled}>
      <Select>
        <SelectTrigger aria-label="Conta" onPointerDown={onPointerDown}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Conta A</SelectItem>
        </SelectContent>
      </Select>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger onPointerDown={onPointerDown}>Ações</DropdownMenuTrigger>
        <DropdownMenuContent>Menu aberto</DropdownMenuContent>
      </DropdownMenu>
    </fieldset>
  )
}

const press = (element: HTMLElement) =>
  fireEvent.pointerDown(element, { button: 0, ctrlKey: false, pointerType: 'mouse' })

describe('triggers inside a disabled fieldset', () => {
  it('do not open with the mouse', () => {
    const onPointerDown = vi.fn()
    render(<Fields disabled onPointerDown={onPointerDown} />)
    press(screen.getByRole('combobox', { name: 'Conta' }))
    press(screen.getByRole('button', { name: 'Ações' }))
    expect(screen.queryByRole('option')).not.toBeInTheDocument()
    expect(screen.queryByText('Menu aberto')).not.toBeInTheDocument()
    expect(onPointerDown).not.toHaveBeenCalled()
  })

  it.each([
    ['combobox', 'Conta', 'Conta A'],
    ['button', 'Ações', 'Menu aberto'],
  ])('open as usual when enabled (%s)', (role, name, content) => {
    const onPointerDown = vi.fn()
    render(<Fields disabled={false} onPointerDown={onPointerDown} />)
    press(screen.getByRole(role, { name }))
    expect(screen.getAllByText(content).length).toBeGreaterThan(0)
    expect(onPointerDown).toHaveBeenCalledOnce()
  })
})
