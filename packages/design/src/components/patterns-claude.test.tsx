import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { fireEvent, render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import {
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  useCommandShortcut,
} from './command'
import { ItemCard } from './item-card'
import { SortMenu, ViewToggle } from './view-options'

describe('CommandDialog', () => {
  it('filters items and selects', async () => {
    const onSelect = vi.fn()
    render(
      <CommandDialog open onOpenChange={() => {}}>
        <CommandInput placeholder="Buscar" />
        <CommandList>
          <CommandEmpty>Nada</CommandEmpty>
          <CommandGroup heading="Páginas">
            <CommandItem onSelect={onSelect}>
              Projetos<CommandShortcut>P</CommandShortcut>
            </CommandItem>
            <CommandItem>Artefatos</CommandItem>
          </CommandGroup>
          <CommandSeparator />
        </CommandList>
        <CommandFooter>Esc fechar</CommandFooter>
      </CommandDialog>,
    )
    await userEvent.type(screen.getByPlaceholderText('Buscar'), 'proj')
    expect(screen.queryByText('Artefatos')).toBeNull()
    await userEvent.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalled()
    await userEvent.type(screen.getByPlaceholderText('Buscar'), 'zzz')
    expect(screen.getByText('Nada')).toBeInTheDocument()
  })

  it('on phones is a full sheet: search pill with the round ✕ on its right', async () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 400 })
    window.dispatchEvent(new Event('resize'))
    const onOpenChange = vi.fn()
    render(
      <CommandDialog open onOpenChange={onOpenChange}>
        <CommandInput placeholder="Buscar" />
        <CommandList>
          <CommandItem>Projetos</CommandItem>
        </CommandList>
      </CommandDialog>,
    )
    const wrapper = screen
      .getByPlaceholderText('Buscar')
      .closest('[data-slot=command-input-wrapper]')
    const close = screen.getByRole('button', { name: 'Fechar' })
    expect(wrapper).toContainElement(close)
    await userEvent.click(close)
    expect(onOpenChange).toHaveBeenCalledWith(false)
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1024 })
    window.dispatchEvent(new Event('resize'))
  })

  it('toggles with Ctrl+K and ignores other keys', () => {
    const { result } = renderHook(() => useCommandShortcut())
    fireEvent.keyDown(document, { key: 'j', ctrlKey: true })
    fireEvent.keyDown(document, { key: 'k' })
    expect(result.current[0]).toBe(false)
    fireEvent.keyDown(document, { key: 'k', metaKey: true })
    expect(result.current[0]).toBe(true)
  })
})

describe('SortMenu', () => {
  it('changes sort and grouping', async () => {
    const onSort = vi.fn()
    const onGroup = vi.fn()
    render(
      <SortMenu
        options={[
          { value: 'recent', label: 'Recentes' },
          { value: 'name', label: 'Nome' },
        ]}
        value="recent"
        onValueChange={onSort}
        group={{ label: 'Agrupar por tipo', checked: false, onCheckedChange: onGroup }}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Recentes' }))
    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Nome' }))
    expect(onSort).toHaveBeenCalledWith('name')
    await userEvent.click(screen.getByRole('button', { name: 'Recentes' }))
    await userEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Agrupar por tipo' }))
    expect(onGroup).toHaveBeenCalledWith(true)
  })

  it('falls back to the label for an unknown value', () => {
    render(<SortMenu options={[]} value="x" onValueChange={() => {}} />)
    expect(screen.getByRole('button', { name: 'Ordenar' })).toBeInTheDocument()
  })
})

describe('ViewToggle', () => {
  it('switches mode', async () => {
    const onChange = vi.fn()
    const { container } = render(<ViewToggle value="grid" onValueChange={onChange} />)
    await userEvent.click(screen.getByRole('radio', { name: 'Lista' }))
    expect(onChange).toHaveBeenCalledWith('list')
    await expectNoA11yViolations(container)
  })

  it('switches back to grid', async () => {
    const onChange = vi.fn()
    render(<ViewToggle value="list" onValueChange={onChange} />)
    await userEvent.click(screen.getByRole('radio', { name: 'Grade' }))
    expect(onChange).toHaveBeenCalledWith('grid')
  })
})

describe('ItemCard', () => {
  it('renders full and minimal shapes', async () => {
    const { container, rerender } = render(
      <ItemCard
        icon={<span>i</span>}
        thumbnail={<span>prévia</span>}
        title="Plano"
        meta="há 2 dias"
        actions={<button type="button">Fixar</button>}
        overlay={<a href="/p" aria-label="Abrir Plano" className="absolute inset-0" />}
      />,
    )
    expect(screen.getByText('prévia')).toBeInTheDocument()
    await expectNoA11yViolations(container)
    rerender(<ItemCard title="Só título" />)
    expect(screen.getByText('Só título')).toBeInTheDocument()
  })
})
