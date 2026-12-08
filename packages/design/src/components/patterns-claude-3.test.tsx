import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CalendarDays, Search } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'

import { type NavItem, type NavSection } from '../lib/nav'
import { AppShell } from './app-shell'
import { DatePickerButton } from './date-picker-button'
import { OnboardingDialog, SetupRow } from './onboarding-dialog'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from './resizable'
import { SidePanel, SplitView } from './split-view'

describe('SplitView', () => {
  it('renders content and the panel with a resize handle', async () => {
    const onClose = vi.fn()
    const { container } = render(
      <SplitView
        panel={
          <SidePanel title="Índice" actions={<span>ações</span>} onClose={onClose}>
            corpo
          </SidePanel>
        }
      >
        <main>conteúdo</main>
      </SplitView>,
    )
    expect(screen.getByText('conteúdo')).toBeInTheDocument()
    expect(screen.getByRole('separator', { name: 'Redimensionar painel' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Fechar painel' }))
    expect(onClose).toHaveBeenCalled()
    await expectNoA11yViolations(container)
  })

  it('collapses the panel when closed', () => {
    render(
      <SplitView open={false} panel={<SidePanel>corpo</SidePanel>}>
        conteúdo
      </SplitView>,
    )
    expect(screen.queryByText('corpo')).toBeNull()
    expect(screen.queryByRole('separator')).toBeNull()
  })

  it('side panel with only a title, and a gripped handle', () => {
    render(
      <ResizablePanelGroup>
        <ResizablePanel>a</ResizablePanel>
        <ResizableHandle withHandle aria-label="alça" />
        <ResizablePanel>
          <SidePanel title="Título">b</SidePanel>
        </ResizablePanel>
      </ResizablePanelGroup>,
    )
    expect(screen.getByText('Título')).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByRole('separator', { name: 'alça' })).toBeInTheDocument()
  })

  it('side panel without header', () => {
    render(<SidePanel>só corpo</SidePanel>)
    expect(screen.getByText('só corpo')).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('OnboardingDialog', () => {
  it('renders hero, copy, rows, steps and the CTA', async () => {
    const onSelect = vi.fn()
    render(
      <OnboardingDialog
        open
        hero={<span>arte</span>}
        illustration={<svg />}
        title="Claude é seu assistente"
        description="Pergunte e delegue."
        steps={{ count: 3, current: 1 }}
        cta={{ label: 'Continuar', onSelect }}
      >
        <SetupRow
          icon={<CalendarDays />}
          title="Google Calendar"
          description="Agenda"
          action={<button type="button">Conectar</button>}
        />
        <SetupRow title="Auto-join" />
      </OnboardingDialog>,
    )
    const dialog = screen.getByRole('dialog', { name: 'Claude é seu assistente' })
    expect(within(dialog).getByRole('img', { name: 'Etapa 2 de 3' })).toBeInTheDocument()
    expect(within(dialog).getByText('Auto-join')).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Continuar' }))
    expect(onSelect).toHaveBeenCalled()
    await expectNoA11yViolations(dialog)
  })

  it('renders the minimal form with a close button and custom step label', () => {
    render(
      <OnboardingDialog
        open
        title="Configurar"
        showCloseButton
        closeLabel="Fechar"
        steps={{ count: 2, current: 0, label: 'Passo 1' }}
        cta={{ label: 'Continuar', onSelect: () => {}, disabled: true }}
      />,
    )
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Fechar' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Passo 1' })).toBeInTheDocument()
  })
})

describe('OnboardingDialog without steps', () => {
  it('omits the dots', () => {
    render(<OnboardingDialog open title="Oi" cta={{ label: 'Ok', onSelect: () => {} }} />)
    expect(screen.queryByRole('img')).toBeNull()
  })
})

describe('DatePickerButton', () => {
  it('picks a day and jumps to today', async () => {
    const onValueChange = vi.fn()
    const today = new Date(2026, 11, 1)
    render(
      <DatePickerButton
        value={new Date(2026, 11, 10)}
        onValueChange={onValueChange}
        today={() => today}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Escolher data' }))
    await expectNoA11yViolations(screen.getByRole('dialog'))
    await userEvent.click(screen.getByRole('button', { name: /15/ }))
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 11, 15))
    expect(screen.queryByRole('dialog')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Escolher data' }))
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Escolher data' }))
    await userEvent.click(screen.getByRole('button', { name: 'Hoje' }))
    expect(onValueChange).toHaveBeenLastCalledWith(today)
  })

  it('renders custom trigger content and the default clock', async () => {
    const onValueChange = vi.fn()
    render(
      <DatePickerButton onValueChange={onValueChange} label="Data" todayLabel="Today">
        Dezembro
      </DatePickerButton>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Data' }))
    await userEvent.click(screen.getByRole('button', { name: 'Today' }))
    expect(onValueChange).toHaveBeenCalledWith(expect.any(Date))
  })
})

const sections: NavSection[] = [
  {
    label: 'Conta',
    items: [{ href: '/a', label: 'Agenda', icon: CalendarDays, match: 'prefix' }],
  },
]
const renderNavLink = (
  item: NavItem,
  { onNavigate, children }: { onNavigate: () => void; children: React.ReactNode },
) => (
  <a href={item.href} onClick={onNavigate}>
    {children}
  </a>
)
const setViewportWidth = (value: number) => {
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value })
}

describe('AppShell search', () => {
  it('shows the search row with its shortcut and calls onSelect', async () => {
    const onSelect = vi.fn()
    render(
      <AppShell
        sections={sections}
        pathname="/a"
        renderNavLink={renderNavLink}
        search={{ label: 'Procurar', shortcut: '⌘K', onSelect }}
      >
        <main>x</main>
      </AppShell>,
    )
    const row = screen.getByRole('button', { name: /Procurar/ })
    expect(row).toHaveAttribute('aria-keyshortcuts', '⌘K')
    expect(within(row).getByText('⌘K')).toBeInTheDocument()
    await userEvent.click(row)
    expect(onSelect).toHaveBeenCalled()
  })

  it('renders a custom icon without shortcut next to the primary action, icon rail', () => {
    render(
      <AppShell
        sections={sections}
        pathname="/a"
        renderNavLink={renderNavLink}
        collapsible="icon"
        primaryAction={{ label: 'Criar', icon: CalendarDays, onSelect: () => {} }}
        search={{ label: 'Buscar', icon: Search, onSelect: () => {} }}
      >
        <main>x</main>
      </AppShell>,
    )
    expect(screen.getByRole('button', { name: 'Buscar' })).not.toHaveAttribute('aria-keyshortcuts')
    expect(screen.getByRole('button', { name: 'Criar' })).toBeInTheDocument()
  })

  it('on phones the search is a round magnifier right of the app name in the drawer', async () => {
    setViewportWidth(400)
    const onSelect = vi.fn()
    render(
      <AppShell
        sections={sections}
        pathname="/a"
        renderNavLink={renderNavLink}
        appName={{ label: 'Oilio', href: '/inicio' }}
        search={{ label: 'Procurar', shortcut: '⌘K', onSelect }}
      >
        <main>x</main>
      </AppShell>,
    )
    expect(screen.queryByRole('button', { name: 'Procurar' })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Abrir menu' }))
    const drawer = within(screen.getByRole('dialog'))
    const button = drawer.getByRole('button', { name: 'Procurar' })
    expect(button).toHaveAttribute('data-slot', 'mobile-search')
    expect(drawer.getByRole('link', { name: 'Oilio' })).toBeInTheDocument()
    expect(drawer.queryByText('⌘K')).toBeNull()
    await userEvent.click(button)
    expect(onSelect).toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).toBeNull()
    setViewportWidth(1024)
  })

  it('on phones the brand wins over the app name; search alone keeps its custom icon', async () => {
    setViewportWidth(400)
    const { unmount } = render(
      <AppShell
        sections={sections}
        pathname="/a"
        renderNavLink={renderNavLink}
        brand={<span>Marca</span>}
        appName={{ label: 'Oilio', href: '/inicio' }}
      >
        <main>x</main>
      </AppShell>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Abrir menu' }))
    let drawer = within(screen.getByRole('dialog'))
    expect(drawer.getByText('Marca')).toBeInTheDocument()
    expect(drawer.queryByRole('link', { name: 'Oilio' })).toBeNull()
    unmount()
    render(
      <AppShell
        sections={sections}
        pathname="/a"
        renderNavLink={renderNavLink}
        search={{ label: 'Buscar', icon: Search, onSelect: () => {} }}
      >
        <main>x</main>
      </AppShell>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Abrir menu' }))
    drawer = within(screen.getByRole('dialog'))
    expect(drawer.getByRole('button', { name: 'Buscar' })).toBeInTheDocument()
    setViewportWidth(1024)
  })

  it('on phones the drawer shows the app name linking home; desktop has none', async () => {
    setViewportWidth(400)
    const { unmount } = render(
      <AppShell
        sections={sections}
        pathname="/a"
        renderNavLink={renderNavLink}
        appName={{ label: 'Oilio', href: '/inicio' }}
      >
        <main>x</main>
      </AppShell>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Abrir menu' }))
    const drawer = within(screen.getByRole('dialog'))
    expect(drawer.getByRole('link', { name: 'Oilio' })).toHaveAttribute('href', '/inicio')
    unmount()
    setViewportWidth(1024)
    render(
      <AppShell
        sections={sections}
        pathname="/a"
        renderNavLink={renderNavLink}
        appName={{ label: 'Oilio', href: '/inicio' }}
      >
        <main>x</main>
      </AppShell>,
    )
    expect(screen.queryByText('Oilio')).toBeNull()
  })
})
