import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { normalizeSearch } from '../lib/search'
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from './command'

describe('Command', () => {
  it('finds items ignoring accents and case, either way round', async () => {
    render(
      <Command>
        <CommandInput placeholder="Procurar" />
        <CommandList>
          <CommandEmpty>Nada</CommandEmpty>
          <CommandItem>Configurações</CommandItem>
          <CommandItem>Calendário</CommandItem>
        </CommandList>
      </Command>,
    )
    const input = screen.getByPlaceholderText('Procurar')
    await userEvent.type(input, 'configuracoes')
    expect(screen.getByText('Configurações')).toBeInTheDocument()
    expect(screen.queryByText('Calendário')).not.toBeInTheDocument()
    await userEvent.clear(input)
    await userEvent.type(input, 'CALENDÁRIO')
    expect(screen.getByText('Calendário')).toBeInTheDocument()
  })
})

describe('normalizeSearch', () => {
  it('drops case and accents, keeps digits', () => {
    expect(normalizeSearch('  João Ação 2027 ')).toBe('joao acao 2027')
  })
})
