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

type Overrides = {
  status?: string
  from?: string
  to?: string
  types?: string[]
  pinned?: boolean
}

function filters(overrides: Overrides = {}) {
  const onStatus = vi.fn()
  const onPeriod = vi.fn()
  const onTypes = vi.fn()
  const onPinned = vi.fn()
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
    {
      key: 'type',
      kind: 'multi',
      label: 'Tipo',
      values: overrides.types ?? [],
      options: [
        { value: 'doc', label: 'Documentos', count: 3 },
        { value: 'slide', label: 'Apresentações', count: 0 },
      ],
      onChange: onTypes,
    },
    {
      key: 'pinned',
      kind: 'toggle',
      label: 'Fixados',
      description: 'Só os fixados na barra',
      checked: overrides.pinned ?? false,
      onChange: onPinned,
    },
  ]
  return { list, onStatus, onPeriod, onTypes, onPinned }
}

// Radix submenus don't take jsdom pointer clicks on their items; the keyboard
// is the same path a user takes.
async function choose(user: ReturnType<typeof userEvent.setup>, role: string, name: string) {
  screen.getByRole(role, { name }).focus()
  await user.keyboard('{Enter}')
}

async function openSub(user: ReturnType<typeof userEvent.setup>, label: RegExp) {
  await user.click(screen.getByRole('menuitem', { name: label }))
}

describe('FilterMenu on larger screens (submenu)', () => {
  it('is an icon button that turns blue while filtered', () => {
    const { list } = filters()
    const { rerender } = render(<FilterMenu filters={list} activeCount={0} onClear={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Filtros' })).not.toHaveAttribute('data-active')
    rerender(<FilterMenu filters={list} activeCount={2} onClear={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Filtros (2)' })).toHaveAttribute(
      'data-active',
      'true',
    )
  })

  it('shows each value on its row and picks from the side menu', async () => {
    const user = userEvent.setup()
    const { list, onStatus } = filters()
    render(<FilterMenu filters={list} activeCount={0} onClear={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Filtros' }))
    expect(screen.getByRole('menuitem', { name: /Status\s*Todos/ })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: /Período\s*Qualquer data/ })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: /Tipo\s*Qualquer/ })).toBeInTheDocument()
    // Claude shows "Limpar filtros" only while something is filtered.
    expect(screen.queryByRole('menuitem', { name: 'Limpar filtros' })).not.toBeInTheDocument()
    await openSub(user, /^Status/)
    expect(screen.getByText('Ativos')).toBeInTheDocument()
    expect(screen.getByText('Parados')).toBeInTheDocument()
    await choose(user, 'menuitemradio', 'Rascunho')
    expect(onStatus).toHaveBeenCalledWith('draft')
  })

  it('multi-selects with checkboxes and counts', async () => {
    const user = userEvent.setup()
    const { list, onTypes } = filters({ types: ['doc'] })
    render(<FilterMenu filters={list} activeCount={1} onClear={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Filtros (1)' }))
    expect(screen.getByRole('menuitem', { name: /Tipo\s*Documentos/ })).toBeInTheDocument()
    await openSub(user, /^Tipo/)
    const docs = screen.getByRole('menuitemcheckbox', { name: /Documentos/ })
    expect(docs).toBeChecked()
    expect(within(docs).getByText('3')).toBeInTheDocument()
    await choose(user, 'menuitemcheckbox', 'Apresentações0')
    expect(onTypes).toHaveBeenLastCalledWith(['doc', 'slide'])
    await choose(user, 'menuitemcheckbox', 'Documentos3')
    expect(onTypes).toHaveBeenLastCalledWith([])
  })

  it('reads "all" as every box checked: all but one, only one, back to all', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const bank = (values: string[]): FilterMenuFilter[] => [
      {
        key: 'bank',
        kind: 'multi',
        label: 'Banco',
        allLabel: 'Todos os bancos',
        values,
        options: [
          { value: 'itau', label: 'Itaú', group: 'Bancos' },
          { value: 'nu', label: 'Nubank', group: 'Bancos' },
          { value: 'btg', label: 'BTG', group: 'Bancos' },
        ],
        onChange,
      },
    ]
    const { rerender } = render(<FilterMenu filters={bank([])} activeCount={0} onClear={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Filtros' }))
    expect(screen.getByRole('menuitem', { name: /Banco\s*Todos os bancos/ })).toBeInTheDocument()
    await openSub(user, /^Banco/)
    expect(screen.getByText('Bancos')).toBeInTheDocument()
    expect(screen.getByRole('menuitemcheckbox', { name: 'Itaú' })).toBeChecked()
    // From "all", unchecking one leaves every other one.
    await choose(user, 'menuitemcheckbox', 'Itaú')
    expect(onChange).toHaveBeenLastCalledWith(['nu', 'btg'])
    // Unchecking "all" clears the boxes; the next pick is the only one.
    await choose(user, 'menuitemcheckbox', 'Todos os bancos')
    expect(screen.getByRole('menuitemcheckbox', { name: 'Nubank' })).not.toBeChecked()
    await choose(user, 'menuitemcheckbox', 'Nubank')
    expect(onChange).toHaveBeenLastCalledWith(['nu'])
    // Until the app applies the pick, the boxes never flash back to "all".
    expect(screen.getByRole('menuitemcheckbox', { name: 'Itaú' })).not.toBeChecked()
    expect(screen.getByRole('menuitemcheckbox', { name: 'Todos os bancos' })).not.toBeChecked()
    // Checking every option is the same as no filter.
    rerender(<FilterMenu filters={bank(['nu', 'btg'])} activeCount={1} onClear={vi.fn()} />)
    expect(screen.getByRole('menuitemcheckbox', { name: 'Todos os bancos' })).not.toBeChecked()
    await choose(user, 'menuitemcheckbox', 'Itaú')
    expect(onChange).toHaveBeenLastCalledWith([])
  })

  it('names "all but one" after the one left out', async () => {
    const user = userEvent.setup()
    render(
      <FilterMenu
        filters={[
          {
            key: 'bank',
            kind: 'multi',
            label: 'Banco',
            allLabel: 'Todos os bancos',
            values: ['nu', 'btg'],
            options: [
              { value: 'itau', label: 'Itaú' },
              { value: 'nu', label: 'Nubank' },
              { value: 'btg', label: 'BTG' },
            ],
            onChange: vi.fn(),
          },
        ]}
        activeCount={1}
        onClear={vi.fn()}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Filtros (1)' }))
    expect(screen.getByRole('menuitem', { name: /Banco\s*Todos menos Itaú/ })).toBeInTheDocument()
  })

  it('names several picked values by their count and toggles a row', async () => {
    const user = userEvent.setup()
    const { list, onPinned } = filters({ types: ['doc', 'slide'], pinned: true })
    render(<FilterMenu filters={list} activeCount={2} onClear={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Filtros (2)' }))
    expect(screen.getByRole('menuitem', { name: /Tipo\s*2 selecionados/ })).toBeInTheDocument()
    const pinned = screen.getByRole('menuitemcheckbox', { name: /Fixados/ })
    expect(pinned).toBeChecked()
    expect(within(pinned).getByText('Só os fixados na barra')).toBeInTheDocument()
    await user.click(pinned)
    expect(onPinned).toHaveBeenCalledWith(false)
  })

  it('clears from the menu, after the leading items', async () => {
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
      await openSub(user, /^Período/)
    }
    await open()
    expect(
      screen.getByRole('menuitem', { name: /Período\s*02\/01|2026-01-02/ }),
    ).toBeInTheDocument()
    expect(screen.getByRole('menuitemradio', { name: 'Personalizado…' })).toBeChecked()
    await choose(user, 'menuitemradio', 'Este mês')
    expect(onPeriod).toHaveBeenLastCalledWith('2026-12-01', '2026-12-31')
    await open()
    await choose(user, 'menuitemradio', 'Qualquer data')
    expect(onPeriod).toHaveBeenLastCalledWith('', '')
    await open()
    await choose(user, 'menuitemradio', 'Personalizado…')
    const dialog = within(await screen.findByRole('dialog', { name: 'Período' }))
    await user.click(dialog.getByRole('button', { name: 'Aplicar' }))
    expect(onPeriod).toHaveBeenLastCalledWith('2026-01-02', '')
  })
})

describe('FilterMenu on larger screens (flat)', () => {
  it('lists labelled sections and stays open while picking', async () => {
    const user = userEvent.setup()
    const { list, onStatus, onPeriod } = filters()
    render(<FilterMenu filters={list} activeCount={0} onClear={vi.fn()} layout="flat" />)
    await user.click(screen.getByRole('button', { name: 'Filtros' }))
    const menu = screen.getByRole('menu')
    expect(within(menu).getByText('Status')).toBeInTheDocument()
    expect(within(menu).getByText('Período')).toBeInTheDocument()
    expect(screen.getByRole('menuitemradio', { name: 'Todos' })).toBeChecked()
    await user.click(screen.getByRole('menuitemradio', { name: 'Pausado' }))
    expect(onStatus).toHaveBeenCalledWith('off')
    await user.click(screen.getByRole('menuitemradio', { name: 'Este mês' }))
    expect(onPeriod).toHaveBeenCalledWith('2026-12-01', '2026-12-31')
    await user.click(screen.getByRole('menuitemradio', { name: 'Qualquer data' }))
    expect(onPeriod).toHaveBeenLastCalledWith('', '')
    expect(screen.getByRole('menu')).toBeInTheDocument()
    await expectNoA11yViolations(document.body)
  })
})

describe('FilterMenu edge cases', () => {
  it('types a custom range, closes without applying, and shows an unknown value as is', async () => {
    const user = userEvent.setup()
    const { list, onPeriod } = filters({ status: 'legacy', types: ['gone'] })
    render(<FilterMenu filters={list} activeCount={1} onClear={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Filtros (1)' }))
    expect(screen.getByRole('menuitem', { name: /Status\s*legacy/ })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: /Tipo\s*gone/ })).toBeInTheDocument()
    await openSub(user, /^Período/)
    await choose(user, 'menuitemradio', 'Personalizado…')
    const dialog = within(await screen.findByRole('dialog', { name: 'Período' }))
    await user.type(dialog.getByLabelText('De'), '01/02/2026')
    await user.type(dialog.getByLabelText('Até'), '28/02/2026')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onPeriod).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Filtros (1)' }))
    await openSub(user, /^Período/)
    await choose(user, 'menuitemradio', 'Personalizado…')
    const again = within(await screen.findByRole('dialog', { name: 'Período' }))
    await user.type(again.getByLabelText('De'), '01/02/2026')
    await user.type(again.getByLabelText('Até'), '28/02/2026')
    await user.click(again.getByRole('button', { name: 'Aplicar' }))
    expect(onPeriod).toHaveBeenCalledWith('2026-02-01', '2026-02-28')
  })

  it('turns the all option back into an empty value', async () => {
    const user = userEvent.setup()
    const { list, onStatus } = filters({ status: 'pub' })
    render(<FilterMenu filters={list} activeCount={1} onClear={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Filtros (1)' }))
    await openSub(user, /^Status/)
    await choose(user, 'menuitemradio', 'Todos')
    expect(onStatus).toHaveBeenCalledWith('')
  })
})

describe('FilterMenu on phones', () => {
  afterEach(() => setWidth(1024))

  function renderPhone(overrides: Overrides = {}) {
    setWidth(390)
    const result = filters(overrides)
    render(
      <AppShell
        sections={[
          { label: '', items: [{ href: '/a', label: 'A', icon: CalendarDays, match: 'exact' }] },
        ]}
        pathname="/a"
        renderNavLink={(item, { children }) => <a href={item.href}>{children}</a>}
      >
        <FilterMenu filters={result.list} activeCount={1} onClear={vi.fn()} />
      </AppShell>,
    )
    return result
  }

  it('opens from the round app bar button with the active dot and drills in', async () => {
    const user = userEvent.setup()
    const { onTypes } = renderPhone({ status: 'pub' })
    const bar = within(screen.getByRole('banner'))
    const button = bar.getByRole('button', { name: 'Filtros (1)' })
    expect(button).toHaveAttribute('data-indicator', 'true')
    await user.click(button)
    expect(screen.getByRole('menuitem', { name: /^Status/ })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Limpar filtros' })).toBeInTheDocument()
    await user.click(screen.getByRole('menuitem', { name: /^Tipo/ }))
    await user.click(screen.getByRole('menuitemcheckbox', { name: /Documentos/ }))
    expect(onTypes).toHaveBeenCalledWith(['doc'])
    await expectNoA11yViolations(document.body)
  })

  it('toggles a row in place', async () => {
    const user = userEvent.setup()
    const { onPinned } = renderPhone()
    await user.click(
      within(screen.getByRole('banner')).getByRole('button', { name: 'Filtros (1)' }),
    )
    await user.click(screen.getByRole('menuitemcheckbox', { name: /Fixados/ }))
    expect(onPinned).toHaveBeenCalledWith(true)
  })

  it('opens the custom range dialog from the period drill', async () => {
    const user = userEvent.setup()
    renderPhone()
    await user.click(
      within(screen.getByRole('banner')).getByRole('button', { name: 'Filtros (1)' }),
    )
    await user.click(screen.getByRole('menuitem', { name: /^Período/ }))
    await user.click(screen.getByRole('menuitemradio', { name: 'Personalizado…' }))
    expect(await screen.findByRole('dialog', { name: 'Período' })).toBeInTheDocument()
  })
})

describe('FilterMenu toggle without description', () => {
  it('renders just the label', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <FilterMenu
        activeCount={0}
        onClear={vi.fn()}
        layout="flat"
        filters={[{ key: 'p', kind: 'toggle', label: 'Fixados', checked: false, onChange }]}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Filtros' }))
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Fixados' }))
    expect(onChange).toHaveBeenCalledWith(true)
  })
})
