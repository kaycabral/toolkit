import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Building2, CalendarDays, User } from 'lucide-react'
import { ThemeProvider } from 'next-themes'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { AppBarActions, AppBarButton } from './app-bar'
import { AppShell } from './app-shell'
import { PageHeader } from './page-header'
import { SettingsDialog, SettingsGroup, SettingsItem } from './settings-dialog'
import { WorkspacePicker } from './workspace-picker'

const setWidth = (value: number) =>
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value })

beforeEach(() => setWidth(400))
afterEach(() => setWidth(1024))

describe('AppShell mobileAccount', () => {
  it('shows the initials and opens settings straight away, no menu', async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()
    render(
      <AppShell
        sections={[
          { label: '', items: [{ href: '/a', label: 'A', icon: CalendarDays, match: 'exact' }] },
        ]}
        pathname="/a"
        renderNavLink={(item, { children }) => <a href={item.href}>{children}</a>}
        footer={<button type="button">Menu largo</button>}
        mobileAccount={{ name: 'Kay Cabral', avatarUrl: 'x.png', label: 'Configurações', onOpen }}
      >
        <main>x</main>
      </AppShell>,
    )
    await user.click(screen.getByRole('button', { name: 'Abrir menu' }))
    const drawer = within(screen.getByRole('dialog'))
    expect(drawer.queryByRole('button', { name: 'Menu largo' })).not.toBeInTheDocument()
    const avatar = drawer.getByRole('button', { name: 'Configurações' })
    expect(avatar).toHaveTextContent('KC')
    await user.click(avatar)
    expect(onOpen).toHaveBeenCalledOnce()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    // The desktop toolbar (toggle/back/forward) is not rendered on phones: at
    // the md edge its CSS would show it over the phone menu button.
    expect(screen.queryByRole('button', { name: /barra lateral/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Voltar' })).not.toBeInTheDocument()
  })
})

describe('AppShell mobileAccount without photo', () => {
  it('falls back to the initials', async () => {
    const user = userEvent.setup()
    render(
      <AppShell
        sections={[]}
        pathname="/"
        renderNavLink={(item, { children }) => <a href={item.href}>{children}</a>}
        mobileAccount={{ name: null, secondary: 'ana@x.com', label: 'Conta', onOpen: vi.fn() }}
      >
        <main>x</main>
      </AppShell>,
    )
    await user.click(screen.getByRole('button', { name: 'Abrir menu' }))
    expect(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Conta' }),
    ).toHaveTextContent('A')
  })
})

describe('SettingsDialog phone home extras', () => {
  const SECTIONS = [
    { key: 'conta', label: 'Conta', group: 'conta' },
    { key: 'aparencia', label: 'Aparência', group: 'app' },
  ] as const

  function renderHome(extra: Partial<React.ComponentProps<typeof SettingsDialog>> = {}) {
    return render(
      <ThemeProvider attribute="class">
        <SettingsDialog defaultOpen sections={SECTIONS} {...extra} />
      </ThemeProvider>,
    )
  }

  it('switches workspaces, adds one, picks a theme and signs out', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onAdd = vi.fn()
    const signOut = vi.fn()
    renderHome({
      account: { name: 'Ignored' },
      workspaces: {
        items: [
          { id: 'g', name: 'Guardian App', description: 'Team' },
          { id: 'p', name: 'Pessoal' },
        ],
        current: 'g',
        onSelect,
        onAdd,
        addLabel: 'Adicionar conta',
      },
      appearance: 'aparencia',
      groupLabels: { conta: 'Minha conta' },
      signOut: { onSelect: signOut },
    })
    expect(screen.queryByText('Ignored')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Minha conta' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Guardian App/ })).toHaveAttribute(
      'aria-current',
      'true',
    )
    await user.click(screen.getByRole('button', { name: /Pessoal/ }))
    expect(onSelect).toHaveBeenCalledWith('p')
    await user.click(screen.getByRole('button', { name: 'Adicionar conta' }))
    expect(onAdd).toHaveBeenCalledOnce()

    // The app's appearance section gives way to the inline tiles.
    expect(screen.queryByRole('button', { name: 'Aparência' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: 'Escuro' }))
    expect(screen.getByRole('radio', { name: 'Escuro' })).toHaveAttribute('aria-checked', 'true')

    await user.click(screen.getByRole('button', { name: 'Sair' }))
    expect(signOut).toHaveBeenCalledOnce()
  })

  it('keeps the sections with appearance={true} and lists a workspace without add', () => {
    renderHome({
      appearance: true,
      workspaces: {
        items: [{ id: 'p', name: 'Pessoal', avatarUrl: 'x.png' }],
        current: 'p',
        onSelect: vi.fn(),
      },
      signOut: { label: 'Encerrar', onSelect: vi.fn() },
    })
    expect(screen.getByRole('button', { name: 'Aparência' })).toBeInTheDocument()
    expect(screen.getByRole('radiogroup', { name: 'Aparência' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Encerrar' })).toBeInTheDocument()
  })

  it("puts a section's AppBarActions on the settings bar", async () => {
    const user = userEvent.setup()
    const onAdd = vi.fn()
    render(
      <ThemeProvider attribute="class">
        <SettingsDialog defaultOpen sections={[{ key: 'contas', label: 'Contas', group: 'app' }]}>
          <AppBarActions>
            <AppBarButton aria-label="Nova conta" onClick={onAdd}>
              +
            </AppBarButton>
          </AppBarActions>
        </SettingsDialog>
      </ThemeProvider>,
    )
    expect(screen.queryByRole('button', { name: 'Nova conta' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Contas' }))
    await user.click(screen.getByRole('button', { name: 'Nova conta' }))
    expect(onAdd).toHaveBeenCalledOnce()
  })

  it('names a section by its mobileLabel and drops a group title the bar repeats', async () => {
    const user = userEvent.setup()
    render(
      <ThemeProvider attribute="class">
        <SettingsDialog
          defaultOpen
          sections={[{ key: 'conta', label: 'Conta', mobileLabel: 'Perfil', group: 'conta' }]}
        >
          <SettingsGroup title="Perfil">
            <SettingsItem label="Nome">Kay</SettingsItem>
          </SettingsGroup>
          <SettingsGroup title="Sessões">
            <SettingsItem label="Este aparelho">Agora</SettingsItem>
          </SettingsGroup>
        </SettingsDialog>
      </ThemeProvider>,
    )
    await user.click(screen.getByRole('button', { name: 'Perfil' }))
    const region = within(screen.getByRole('region', { name: 'Perfil' }))
    expect(region.queryByRole('heading', { name: 'Perfil' })).not.toBeInTheDocument()
    expect(region.getByRole('heading', { name: 'Sessões' })).toBeInTheDocument()
  })

  it('repaints the translucent bar when the theme changes', async () => {
    const user = userEvent.setup()
    renderHome({ appearance: true })
    const bar = () => screen.getByRole('heading', { name: 'Configurações' })
    await user.click(screen.getByRole('radio', { name: 'Escuro' }))
    await waitFor(() => expect(bar()).toHaveAttribute('data-repaint', 'dark'))
    expect(document.documentElement).toHaveClass('dark')
    await user.click(screen.getByRole('radio', { name: 'Claro' }))
    await waitFor(() => expect(bar()).toHaveAttribute('data-repaint', 'light'))
  })

  it('has no a11y violations', async () => {
    renderHome({
      appearance: true,
      workspaces: {
        items: [{ id: 'p', name: 'Pessoal' }],
        current: 'p',
        onSelect: vi.fn(),
        onAdd: vi.fn(),
      },
      signOut: { onSelect: vi.fn() },
    })
    await expectNoA11yViolations(document.body)
  })
})

describe('WorkspacePicker', () => {
  it('lists the workspaces with their kind and reports the choice', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <WorkspacePicker
        brand="Fluxi"
        title="Escolha um espaço"
        items={[
          { id: 'g', name: 'Guardian App', kind: 'Team', icon: Building2 },
          { id: 'p', name: 'Pessoal', kind: 'Free', icon: User },
          { id: 'x', name: 'Sem ícone' },
        ]}
        onSelect={onSelect}
        footer={<a href="/sair">Usar outro e-mail</a>}
      />,
    )
    expect(screen.getByRole('heading', { name: 'Escolha um espaço' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Team\s*Guardian App/ }))
    expect(onSelect).toHaveBeenCalledWith('g')
    expect(screen.getByRole('link', { name: 'Usar outro e-mail' })).toBeInTheDocument()
    await expectNoA11yViolations(document.body)
  })

  it('renders without brand or footer', () => {
    render(<WorkspacePicker title="T" items={[]} onSelect={vi.fn()} />)
    expect(screen.getByRole('heading', { name: 'T' })).toBeInTheDocument()
  })
})

describe('AppShell callback action', () => {
  it('runs onSelect from the drawer pill and from the desktop row', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const props = {
      sections: [],
      pathname: '/',
      renderNavLink: (item: { href: string }, { children }: { children: React.ReactNode }) => (
        <a href={item.href}>{children}</a>
      ),
      primaryAction: { label: 'Nova transação', icon: CalendarDays, onSelect },
    }
    const { unmount } = render(
      <AppShell {...props}>
        <main>x</main>
      </AppShell>,
    )
    await user.click(screen.getByRole('button', { name: 'Abrir menu' }))
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Nova transação' }),
    )
    expect(onSelect).toHaveBeenCalledOnce()
    unmount()
    setWidth(1024)
    render(
      <AppShell {...props}>
        <main>x</main>
      </AppShell>,
    )
    await user.click(screen.getByRole('button', { name: 'Nova transação' }))
    expect(onSelect).toHaveBeenCalledTimes(2)
  })
})

describe('PageHeader on phones', () => {
  // jsdom has no media queries: this only checks the title stays in the
  // accessibility tree (sr-only, not removed) with or without actions.
  it('keeps the title as the page heading, with or without actions', () => {
    const { unmount } = render(
      <PageHeader title="Transações" actions={<button type="button">Nova</button>} />,
    )
    expect(screen.getByRole('heading', { name: 'Transações' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Nova' })).toBeInTheDocument()
    unmount()
    render(<PageHeader title="Painel" />)
    expect(screen.getByRole('heading', { name: 'Painel' })).toBeInTheDocument()
  })
})
