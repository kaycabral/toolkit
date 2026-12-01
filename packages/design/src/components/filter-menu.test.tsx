import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CalendarDays } from 'lucide-react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { AppShell } from './app-shell'
import { DropdownMenuItem } from './dropdown-menu'
import { FilterMenu, type FilterMenuFilter } from './filter-menu'

const setWidth = (value: number) =>
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value })

function filters(overrides: { status?: string; from?: string; to?: string } = {}) {
  const onStatus = vi.fn()
  const onPeriod = vi.fn()
  const list: FilterMenuFilter[] = [
    {
      key: 'status',
      label: 'Status',
      value: overrides.status ?? '',
      options: [
        { value: '', label: 'Todos' },
        { value: 'pub', label: 'Publicado', group: 'Ativos' },
        { value: 'draft', label: 'Rascunho', group: 'Ativos' },
        { value: 'off', label: 'Pausado', group: 'Parados' },
      ],
      onChange: onStatus,
    },
    {
      key: 'period',
      kind: 'period',
      label: 'Período',
      from: overrides.from ?? '',
      to: overrides.to ?? '',
      presets: [{ key: 'month', label: 'Este mês', from: '2026-12-01', to: '2026-12-31' }],
      onChange: onPeriod,
    },
  ]
  return { list, onStatus, onPeriod }
}

describe('FilterMenu on larger screens', () => {
  it('drills into a choice with group headings and picks an option', async () => {
    const user = userEvent.setup()
    const { list, onStatus } = filters()
    render(<FilterMenu filters={list} activeCount={0} onClear={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Filtros' }))
    expect(screen.getByRole('menuitem', { name: 'Limpar filtros' })).toHaveAttribute(
      'data-disabled',
    )
    await user.click(screen.getByRole('menuitem', { name: /^Status/ }))
    expect(screen.getByText('Ativos')).toBeInTheDocument()
    expect(screen.getByText('Parados')).toBeInTheDocument()
    await user.click(screen.getByRole('menuitemradio', { name: 'Rascunho' }))
    expect(onStatus).toHaveBeenCalledWith('draft')
  })

  it('shows the value in use and clears from the menu', async () => {
    const user = userEvent.setup()
    const onClear = vi.fn()
    const { list } = filters({ status: 'pub', from: '2026-12-01', to: '2026-12-31' })
    render(
      <FilterMenu
        filters={list}
        activeCount={2}
        onClear={onClear}
        leading={<DropdownMenuItem>Selecionar</DropdownMenuItem>}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Filtros (2)' }))
    expect(screen.getByRole('menuitem', { name: 'Selecionar' })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: /Status\s*Publicado/ })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: /Período\s*Este mês/ })).toBeInTheDocument()
    await user.click(screen.getByRole('menuitem', { name: 'Limpar filtros' }))
    expect(onClear).toHaveBeenCalledOnce()
  })

  it('picks a preset, "any date", and a custom range through the dialog', async () => {
    const user = userEvent.setup()
    const { list, onPeriod } = filters({ from: '2026-01-02', to: '' })
    render(<FilterMenu filters={list} activeCount={1} onClear={vi.fn()} />)
    const open = async () => {
      await user.click(screen.getByRole('button', { name: 'Filtros (1)' }))
      await user.click(screen.getByRole('menuitem', { name: /^Período/ }))
    }
    await open()
    expect(screen.getByRole('menuitemradio', { name: 'Personalizado…' })).toHaveAttribute(
      'data-state',
      'checked',
    )
    await user.click(screen.getByRole('menuitemradio', { name: 'Este mês' }))
    expect(onPeriod).toHaveBeenLastCalledWith('2026-12-01', '2026-12-31')
    await open()
    await user.click(screen.getByRole('menuitemradio', { name: 'Qualquer data' }))
    expect(onPeriod).toHaveBeenLastCalledWith('', '')
    await open()
    await user.click(screen.getByRole('menuitemradio', { name: 'Personalizado…' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Período' }))
    await user.click(dialog.getByRole('button', { name: 'Aplicar' }))
    expect(onPeriod).toHaveBeenLastCalledWith('2026-01-02', '')
  })
})

describe('FilterMenu edge cases', () => {
  it('types a custom range, closes without applying, and shows an unknown value as is', async () => {
    const user = userEvent.setup()
    const { list, onPeriod } = filters({ status: 'legacy' })
    render(<FilterMenu filters={list} activeCount={1} onClear={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Filtros (1)' }))
    expect(screen.getByRole('menuitem', { name: /Status\s*legacy/ })).toBeInTheDocument()
    await user.click(screen.getByRole('menuitem', { name: /^Período/ }))
    await user.click(screen.getByRole('menuitemradio', { name: 'Personalizado…' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Período' }))
    await user.type(dialog.getByLabelText('De'), '01/02/2026')
    await user.type(dialog.getByLabelText('Até'), '28/02/2026')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onPeriod).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Filtros (1)' }))
    await user.click(screen.getByRole('menuitem', { name: /^Período/ }))
    await user.click(screen.getByRole('menuitemradio', { name: 'Personalizado…' }))
    const again = within(await screen.findByRole('dialog', { name: 'Período' }))
    await user.type(again.getByLabelText('De'), '01/02/2026')
    await user.type(again.getByLabelText('Até'), '28/02/2026')
    await user.click(again.getByRole('button', { name: 'Aplicar' }))
    expect(onPeriod).toHaveBeenCalledWith('2026-02-01', '2026-02-28')
  })
})

describe('FilterMenu on phones', () => {
  afterEach(() => setWidth(1024))

  it('opens from the round app bar button with the active dot', async () => {
    setWidth(390)
    const { list } = filters({ status: 'pub' })
    render(
      <AppShell
        sections={[
          { label: '', items: [{ href: '/a', label: 'A', icon: CalendarDays, match: 'exact' }] },
        ]}
        pathname="/a"
        renderNavLink={(item, { children }) => <a href={item.href}>{children}</a>}
      >
        <FilterMenu filters={list} activeCount={1} onClear={vi.fn()} />
      </AppShell>,
    )
    const bar = within(screen.getByRole('banner'))
    const button = bar.getByRole('button', { name: 'Filtros (1)' })
    expect(button).toHaveAttribute('data-indicator', 'true')
    await userEvent.setup().click(button)
    expect(screen.getByRole('menuitem', { name: /^Status/ })).toBeInTheDocument()
    await expectNoA11yViolations(document.body)
  })

  describe('FilterMenu "all" option', () => {
    it('turns the all option back into an empty value', async () => {
      const user = userEvent.setup()
      const { list, onStatus } = filters({ status: 'pub' })
      render(<FilterMenu filters={list} activeCount={1} onClear={vi.fn()} />)
      await user.click(screen.getByRole('button', { name: 'Filtros (1)' }))
      await user.click(screen.getByRole('menuitem', { name: /^Status/ }))
      await user.click(screen.getByRole('menuitemradio', { name: 'Todos' }))
      expect(onStatus).toHaveBeenCalledWith('')
    })
  })
})
