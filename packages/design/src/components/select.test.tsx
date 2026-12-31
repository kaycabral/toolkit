import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PHONE_CHECK_ROW, PHONE_CONTENT } from '../lib/phone-menu'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from './select'

// Open-state relies on scrollIntoView + Pointer Capture, both stubbed in
// vitest.setup.ts so the portalled listbox can be asserted here.
function Picker({ defaultOpen = false }: { defaultOpen?: boolean }) {
  return (
    <Select defaultOpen={defaultOpen}>
      <SelectTrigger aria-label="Unidade">
        <SelectValue placeholder="Selecione" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Unidades</SelectLabel>
          <SelectItem value="matriz">Matriz</SelectItem>
          <SelectSeparator />
          <SelectItem value="filial">Filial</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

describe('Select', () => {
  it('opens on phones as the same card as a menu, the check before the name', () => {
    render(<Picker defaultOpen />)
    expect(screen.getByRole('listbox')).toHaveClass(...PHONE_CONTENT.split(' '))
    expect(screen.getByRole('option', { name: 'Matriz' })).toHaveClass(
      ...PHONE_CHECK_ROW.split(' '),
    )
  })

  it('renders the trigger with its placeholder when closed', () => {
    render(<Picker />)
    const trigger = screen.getByRole('combobox', { name: 'Unidade' })
    expect(trigger).toBeInTheDocument()
    expect(trigger).toHaveTextContent('Selecione')
  })

  it('shows the value alone when plain', () => {
    render(
      <Select defaultValue="a">
        <SelectTrigger aria-label="Categoria" variant="plain">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Mercado</SelectItem>
        </SelectContent>
      </Select>,
    )
    const trigger = screen.getByRole('combobox', { name: 'Categoria' })
    expect(trigger).toHaveAttribute('data-variant', 'plain')
    expect(trigger).toHaveClass('w-auto', 'border-transparent')
    expect(trigger).not.toHaveClass('w-full')
  })

  it('lets a long picked label shrink and truncate instead of widening the trigger', () => {
    const bank = 'Banco Inter Empresarial'
    render(
      <Select defaultValue="card">
        <SelectTrigger aria-label="Conta">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="card">
            <svg role="img" aria-label="Cartão" />
            {bank} · {'Cartão Mastercard Black'}
          </SelectItem>
        </SelectContent>
      </Select>,
    )
    const trigger = screen.getByRole('combobox', { name: 'Conta' })
    expect(trigger).toHaveClass('min-w-0')
    // The text runs merge into one truncating span; the icon stays beside it.
    const text = within(trigger).getByText('Banco Inter Empresarial · Cartão Mastercard Black')
    expect(text).toHaveClass('truncate', 'min-w-0')
    expect(within(trigger).getByRole('img', { name: 'Cartão' })).toBeInTheDocument()
  })

  it('keeps an icon beside the text of its option, on one line', () => {
    render(
      <Select open>
        <SelectTrigger aria-label="Espaço" />
        <SelectContent>
          <SelectItem value="shop">
            <svg role="img" aria-label="Loja" />
            Loja do bairro
          </SelectItem>
        </SelectContent>
      </Select>,
    )
    const row = within(screen.getByRole('option')).getByText(
      (_, element) => element?.getAttribute('data-slot') === 'select-item-row',
    )
    expect(row).toHaveClass('flex', 'items-center')
    expect(within(row).getByRole('img', { name: 'Loja' })).toBeInTheDocument()
    expect(within(row).getByText('Loja do bairro')).toBeInTheDocument()
  })

  it('renders a small trigger when size is sm', () => {
    render(
      <Select>
        <SelectTrigger size="sm" aria-label="Compacto">
          <SelectValue placeholder="x" />
        </SelectTrigger>
      </Select>,
    )
    expect(screen.getByRole('combobox', { name: 'Compacto' })).toHaveAttribute('data-size', 'sm')
  })

  it('renders the listbox content and options when open', () => {
    render(<Picker defaultOpen />)
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Matriz' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Filial' })).toBeInTheDocument()
  })

  it('has no accessibility violations while open', async () => {
    render(<Picker defaultOpen />)
    await expectNoA11yViolations(document.body)
  })
})
