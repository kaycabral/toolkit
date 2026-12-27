import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CalendarDays, CreditCard, Lock } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'

import { type NavItem, type NavSection } from '../lib/nav'
import { AppShell } from './app-shell'

const sections: NavSection[] = [
  {
    label: 'Conta',
    items: [
      { href: '/me/appointments', label: 'Meus agendamentos', icon: CalendarDays, match: 'prefix' },
      { href: '/me/subscriptions', label: 'Minhas assinaturas', icon: CreditCard, match: 'prefix' },
    ],
  },
]

// Render each nav item as a plain anchor — the consumer owns routing, the shell
// only supplies the icon+label content and the active/mobile behavior.
const renderNavLink = (
  item: NavItem,
  { onNavigate, children }: { onNavigate: () => void; children: React.ReactNode },
) => (
  <a href={item.href} onClick={onNavigate}>
    {children}
  </a>
)

function renderShell(pathname = '/me/appointments') {
  return render(
    <AppShell
      brand={<span>Minha conta</span>}
      sections={sections}
      pathname={pathname}
      renderNavLink={renderNavLink}
      footer={<span>Conta do usuário</span>}
      headerStart={<span>contexto</span>}
      headerEnd={<span>sinos</span>}
    >
      <main>conteúdo</main>
    </AppShell>,
  )
}

describe('AppShell', () => {
  it('lets the app control the expanded state', async () => {
    const onOpenChange = vi.fn()
    render(
      <AppShell
        brand={<span>Minha conta</span>}
        sections={sections}
        pathname="/me/appointments"
        renderNavLink={renderNavLink}
        open={false}
        onOpenChange={onOpenChange}
      >
        <main>conteúdo</main>
      </AppShell>,
    )
    await userEvent.click(screen.getAllByRole('button', { name: 'Alternar barra lateral' })[0]!)
    // Controlled and collapsed: the toggle asks the app to expand it.
    expect(onOpenChange).toHaveBeenCalledWith(true)
  })

  it('defaults to the Claude-app chrome: toolbar, offcanvas sidebar, header clear of it', async () => {
    render(
      <AppShell
        brand={<span>Minha conta</span>}
        sections={sections}
        pathname="/me/appointments"
        renderNavLink={renderNavLink}
        defaultOpen={false}
        toolbarLabels={{ back: 'Anterior' }}
      >
        <main>conteúdo</main>
      </AppShell>,
    )
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Avançar' })).toBeInTheDocument()
    // Collapsed: the header leaves room for the fixed toolbar on md+.
    expect(screen.getByRole('banner')).toHaveClass('md:pl-28')
    await userEvent.click(screen.getByRole('button', { name: 'Mostrar barra lateral' }))
    expect(screen.getByRole('button', { name: 'Ocultar barra lateral' })).toBeInTheDocument()
    expect(screen.getByRole('banner')).not.toHaveClass('md:pl-28')
  })

  it('shows the top bar only on phones when it has nothing to hold, and the sidebar action', () => {
    render(
      <AppShell
        sections={sections}
        pathname="/me/appointments"
        renderNavLink={renderNavLink}
        primaryAction={{ href: '/publicar', label: 'Publicar', icon: CreditCard, match: 'exact' }}
      >
        <main>conteúdo</main>
      </AppShell>,
    )
    expect(screen.getByRole('banner')).toHaveClass('md:hidden')
    // The primary action is a link rendered by the app, outside the nav landmark.
    expect(screen.getByRole('link', { name: 'Publicar' })).toHaveAttribute('href', '/publicar')
    expect(
      within(screen.getByRole('navigation', { name: 'Navegação principal' })).queryByRole('link', {
        name: 'Publicar',
      }),
    ).not.toBeInTheDocument()
    // No brand: the sidebar starts with the action, as in the Claude app.
    expect(screen.queryByText('Minha conta')).not.toBeInTheDocument()
  })

  it('gives the rows no tooltip when their label is always visible', async () => {
    const user = userEvent.setup()
    renderShell()
    await user.hover(screen.getByRole('link', { name: 'Meus agendamentos' }))
    await new Promise((resolve) => setTimeout(resolve, 700))
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('keeps the top bar on desktop when it holds header content', () => {
    renderShell()
    expect(screen.getByRole('banner')).not.toHaveClass('md:hidden')
  })

  it('keeps the icon rail and the header toggle with collapsible="icon"', () => {
    render(
      <AppShell
        brand={<span>Minha conta</span>}
        sections={sections}
        pathname="/me/appointments"
        renderNavLink={renderNavLink}
        collapsible="icon"
        defaultOpen={false}
        primaryAction={{ href: '/novo', label: 'Novo', icon: CreditCard, match: 'exact' }}
      >
        <main>conteúdo</main>
      </AppShell>,
    )
    expect(screen.queryByRole('button', { name: 'Voltar' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Novo' })).toHaveAttribute('href', '/novo')
    expect(
      within(screen.getByRole('banner')).getByRole('button', { name: 'Alternar barra lateral' }),
    ).not.toHaveClass('md:hidden')
  })

  it('renders the brand, nav links, footer and header slots', () => {
    renderShell()
    expect(screen.getByText('Minha conta')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /meus agendamentos/i })).toHaveAttribute(
      'href',
      '/me/appointments',
    )
    expect(screen.getByRole('link', { name: /minhas assinaturas/i })).toBeInTheDocument()
    expect(screen.getByText('Conta do usuário')).toBeInTheDocument()
    expect(screen.getByText('contexto')).toBeInTheDocument()
    expect(screen.getByText('sinos')).toBeInTheDocument()
    expect(screen.getByText('conteúdo')).toBeInTheDocument()
  })

  it('marks the link matching the current pathname as active', () => {
    renderShell('/me/subscriptions')
    expect(screen.getByRole('link', { name: /minhas assinaturas/i })).toHaveAttribute(
      'data-active',
      'true',
    )
    expect(screen.getByRole('link', { name: /meus agendamentos/i })).toHaveAttribute(
      'data-active',
      'false',
    )
  })

  it('labels the nav landmark', () => {
    renderShell()
    expect(screen.getByRole('navigation', { name: 'Navegação principal' })).toBeInTheDocument()
  })

  it('omits the footer region when no footer is given', () => {
    render(
      <AppShell
        brand={<span>Marca</span>}
        sections={sections}
        pathname="/x"
        renderNavLink={renderNavLink}
      >
        <main>x</main>
      </AppShell>,
    )
    expect(screen.queryByText('Conta do usuário')).not.toBeInTheDocument()
  })

  it('names groups for screen readers only, with no visible heading', () => {
    render(
      <AppShell
        brand={<span>Marca</span>}
        sections={[...sections, { label: 'Mais', items: sections[0]!.items.slice(0, 1) }]}
        pathname="/x"
        renderNavLink={renderNavLink}
      >
        <main>x</main>
      </AppShell>,
    )
    expect(screen.getByRole('group', { name: 'Conta' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Mais' })).toBeInTheDocument()
    expect(screen.queryByText('Conta')).not.toBeInTheDocument()
  })

  it('keeps the row gap across group borders, so every row is evenly spaced', () => {
    render(
      <AppShell
        sections={[...sections, { label: 'Mais', items: sections[0]!.items.slice(0, 1) }]}
        pathname="/x"
        renderNavLink={renderNavLink}
      >
        <main>x</main>
      </AppShell>,
    )
    expect(screen.getByRole('group', { name: 'Mais' })).toHaveClass('pt-0.5')
    expect(screen.getByRole('group', { name: 'Conta' })).toHaveClass('pb-0')
  })

  it('omits the group label when a section has none', () => {
    render(
      <AppShell
        brand={<span>Marca</span>}
        sections={[{ label: '', items: sections[0]!.items }]}
        pathname="/x"
        renderNavLink={renderNavLink}
      >
        <main>x</main>
      </AppShell>,
    )
    // The unlabeled group still renders its items, just no group heading.
    expect(screen.getByRole('link', { name: /meus agendamentos/i })).toBeInTheDocument()
  })

  it('keeps the page icon and puts the trailing marker after the label', () => {
    render(
      <AppShell
        brand={<span>Marca</span>}
        sections={[{ label: '', items: [{ ...sections[0]!.items[0]!, trailingIcon: Lock }] }]}
        pathname="/x"
        renderNavLink={renderNavLink}
      >
        <main>x</main>
      </AppShell>,
    )
    // Page icon first, then the label, then the marker.
    expect(screen.getByRole('link', { name: /meus agendamentos/i }).innerHTML).toMatch(
      /lucide-calendar-days[\s\S]*Meus agendamentos[\s\S]*lucide-lock/,
    )
  })

  it('runs the navigate callback when a nav link is activated', async () => {
    renderShell()
    // The shell wires onNavigate (mobile-close) into the rendered link's
    // onClick — activating it must not throw and keeps the link mounted.
    await userEvent.click(screen.getByRole('link', { name: /meus agendamentos/i }))
    expect(screen.getByRole('link', { name: /meus agendamentos/i })).toBeInTheDocument()
  })

  it('has no accessibility violations', async () => {
    const { container } = renderShell()
    await expectNoA11yViolations(container)
  })

  // Regression #1374 + blank-footer follow-up — below the mobile breakpoint the
  // sidebar (and its `footer` account menu) folds off-canvas, so the shell
  // surfaces a separate compact `account` menu in the header. CRITICAL: that
  // header menu is gated on the SAME `useIsMobile()` signal the sidebar uses to
  // fold — NOT a CSS `md:` query. On a real phone `window.innerWidth` and the CSS
  // `@media (min-width:768px)` disagree by a pixel at the boundary; a CSS-gated
  // header menu could hide (CSS=desktop) at the exact width the sidebar already
  // folded (JS=mobile), leaving NO account menu and a blank footer. One source of
  // truth: the header account menu renders iff `isMobile`, in lockstep with the
  // sidebar. Below asserts both regimes by driving `window.innerWidth` — the JS
  // width `useIsMobile()` reads (`window.innerWidth < 768`).
  const setViewportWidth = (width: number) => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: width,
    })
  }

  it('no celular: header com menu redondo e título da rota; conta e criar no rodapé da gaveta', async () => {
    // < 768 → useIsMobile() === true.
    setViewportWidth(400)
    const user = userEvent.setup()
    render(
      <AppShell
        brand={<span>Marca</span>}
        sections={sections}
        pathname="/me/subscriptions"
        renderNavLink={renderNavLink}
        footer={<span>Conta ampla (sidebar)</span>}
        account={<button type="button">Conta compacta</button>}
        headerEnd={<span>sinos</span>}
        primaryAction={{
          href: '/novo',
          label: 'Novo agendamento',
          icon: CalendarDays,
          match: 'exact',
        }}
      >
        <main>x</main>
      </AppShell>,
    )

    const header = within(screen.getByRole('banner'))
    expect(header.getByText('Minhas assinaturas')).toBeInTheDocument()
    expect(header.getByText('sinos')).toBeInTheDocument()
    expect(header.queryByRole('button', { name: 'Conta compacta' })).not.toBeInTheDocument()
    // The create action lives only in the drawer (no floating pill).
    expect(screen.queryByRole('link', { name: 'Novo agendamento' })).not.toBeInTheDocument()

    await user.click(header.getByRole('button', { name: 'Abrir menu' }))
    const drawer = within(screen.getByRole('dialog'))
    expect(drawer.getByRole('button', { name: 'Conta compacta' })).toBeInTheDocument()
    expect(drawer.getByRole('link', { name: 'Novo agendamento' })).toBeInTheDocument()
    expect(drawer.queryByText('Conta ampla (sidebar)')).not.toBeInTheDocument()
    expect(drawer.getByRole('link', { name: 'Minhas assinaturas' })).toBeInTheDocument()
    await user.click(drawer.getByRole('link', { name: 'Novo agendamento' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    setViewportWidth(1024)
  })

  it('no celular: sem ação de criar, a gaveta usa o footer como menu da conta', () => {
    setViewportWidth(400)
    render(
      <AppShell
        sections={sections}
        pathname="/x"
        renderNavLink={renderNavLink}
        footer={<button type="button">Conta ampla</button>}
      >
        <main>x</main>
      </AppShell>,
    )
    expect(within(screen.getByRole('banner')).queryByText(/\S/)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }))
    const drawer = within(screen.getByRole('dialog'))
    expect(drawer.getAllByRole('link')).toHaveLength(2)
    expect(drawer.getByRole('button', { name: 'Conta ampla' })).toBeInTheDocument()
    setViewportWidth(1024)
  })

  it('no celular: drawerFooter ocupa o rodapé da gaveta no lugar da conta compacta', () => {
    setViewportWidth(400)
    render(
      <AppShell
        sections={sections}
        pathname="/x"
        renderNavLink={renderNavLink}
        footer={<span>Conta ampla (sidebar)</span>}
        account={<button type="button">Conta compacta</button>}
        mobileAccount={{
          name: 'Kay',
          secondary: null,
          avatarUrl: null,
          label: 'Ajustes',
          onOpen: vi.fn(),
        }}
        drawerFooter={<button type="button">Negócio · Unidade</button>}
      >
        <main>x</main>
      </AppShell>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }))
    const drawer = within(screen.getByRole('dialog'))
    expect(drawer.getByRole('button', { name: 'Negócio · Unidade' })).toBeInTheDocument()
    expect(drawer.queryByRole('button', { name: 'Ajustes' })).not.toBeInTheDocument()
    expect(drawer.queryByRole('button', { name: 'Conta compacta' })).not.toBeInTheDocument()
    setViewportWidth(1024)
  })

  it('no celular: o título pode vir do app', () => {
    setViewportWidth(400)
    render(
      <AppShell
        sections={sections}
        pathname="/x"
        renderNavLink={renderNavLink}
        title="Início"
        headerStart={<span>contexto</span>}
        primaryAction={{ href: '/novo', label: 'Novo', icon: CalendarDays, match: 'exact' }}
      >
        <main>x</main>
      </AppShell>,
    )
    expect(within(screen.getByRole('banner')).getByText('Início')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }))
    expect(within(screen.getByRole('dialog')).getByText('contexto')).toBeInTheDocument()
    setViewportWidth(1024)
  })

  it('não duplica o menu de conta no header quando desktop — a sidebar o detém (#1374)', () => {
    // >= 768 → useIsMobile() === false.
    setViewportWidth(1200)
    render(
      <AppShell
        brand={<span>Marca</span>}
        sections={sections}
        pathname="/x"
        renderNavLink={renderNavLink}
        footer={<span>Conta ampla (sidebar)</span>}
        account={<button type="button">Conta compacta</button>}
        headerEnd={<span>sinos</span>}
      >
        <main>x</main>
      </AppShell>,
    )

    // On desktop the sidebar footer owns the account menu, so the header does NOT
    // render a second (compact) copy.
    expect(screen.queryByRole('button', { name: 'Conta compacta' })).not.toBeInTheDocument()
  })

  it('renders no header account slot when `account` is omitted (#1374)', () => {
    // Even on mobile (where the header WOULD surface a compact account menu), with
    // no `account` slot the header carries no account menu and the wide sidebar
    // footer never leaks into it.
    setViewportWidth(400)
    render(
      <AppShell
        brand={<span>Marca</span>}
        sections={sections}
        pathname="/x"
        renderNavLink={renderNavLink}
        footer={<button type="button">Conta ampla (sidebar)</button>}
        headerEnd={<span>sinos</span>}
      >
        <main>x</main>
      </AppShell>,
    )
    const header = within(screen.getByRole('banner'))
    expect(header.queryByRole('button', { name: 'Conta ampla (sidebar)' })).not.toBeInTheDocument()
  })
})

describe('AppShell notice', () => {
  const setViewportWidth = (width: number) => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: width,
    })
  }

  function renderWithNotice() {
    return render(
      <AppShell
        brand={<span>Marca</span>}
        sections={sections}
        pathname="/me/appointments"
        renderNavLink={renderNavLink}
        notice={<p>Pagamento pendente</p>}
      >
        <main>conteúdo</main>
      </AppShell>,
    )
  }

  it('shows the notice once, in its own region beside the content', () => {
    setViewportWidth(1280)
    renderWithNotice()
    const region = screen.getByRole('region', { name: 'Aviso' })
    expect(region).toHaveTextContent('Pagamento pendente')
    expect(region).not.toHaveClass('pt-[calc(var(--safe-top)+3.375rem)]')
    expect(within(screen.getByRole('main')).queryByText('Pagamento pendente')).toBeNull()
  })

  it('on phones starts the notice below the floating header', () => {
    setViewportWidth(400)
    renderWithNotice()
    expect(screen.getByRole('region', { name: 'Aviso' })).toHaveClass(
      'pt-[calc(var(--safe-top)+3.375rem)]',
    )
  })

  it('renders no notice region without a notice', () => {
    setViewportWidth(1280)
    renderShell()
    expect(screen.queryByRole('region', { name: 'Aviso' })).toBeNull()
  })
})

describe('AppShell modeSwitch', () => {
  const setViewportWidth = (width: number) => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: width,
    })
  }
  const precedes = (a: HTMLElement, b: HTMLElement) =>
    Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)

  function renderWithMode(props: Partial<React.ComponentProps<typeof AppShell>> = {}) {
    return render(
      <AppShell
        sections={sections}
        pathname="/me/appointments"
        renderNavLink={renderNavLink}
        appName={{ label: 'Meu app', href: '/' }}
        modeSwitch={<button type="button">Modo Chat</button>}
        {...props}
      >
        <main>conteúdo</main>
      </AppShell>,
    )
  }

  it('shows on top of the open sidebar, after the toolbar buttons', () => {
    setViewportWidth(1280)
    renderWithMode()
    const mode = screen.getByRole('button', { name: 'Modo Chat' })
    expect(precedes(screen.getByRole('button', { name: 'Avançar' }), mode)).toBe(true)
    expect(precedes(mode, screen.getByRole('link', { name: 'Meus agendamentos' }))).toBe(true)
  })

  it('hides with the collapsed sidebar and shows while it peeks', async () => {
    setViewportWidth(1280)
    const user = userEvent.setup()
    renderWithMode({ defaultOpen: false })
    expect(screen.queryByRole('button', { name: 'Modo Chat' })).toBeNull()
    await user.hover(screen.getByRole('button', { name: 'Mostrar barra lateral' }))
    expect(screen.getByRole('button', { name: 'Modo Chat' })).toBeInTheDocument()
  })

  it('with collapsible="icon" stays in the sidebar header', () => {
    setViewportWidth(1280)
    renderWithMode({ collapsible: 'icon' })
    const mode = screen.getByRole('button', { name: 'Modo Chat' })
    expect(precedes(mode, screen.getByRole('link', { name: 'Meus agendamentos' }))).toBe(true)
  })

  it('on phones sits in the drawer top row, between the app name and the search', async () => {
    setViewportWidth(400)
    const user = userEvent.setup()
    renderWithMode({ search: { label: 'Procurar', onSelect: vi.fn() } })
    await user.click(screen.getByRole('button', { name: 'Abrir menu' }))
    const drawer = within(screen.getByRole('dialog'))
    const mode = drawer.getByRole('button', { name: 'Modo Chat' })
    expect(precedes(drawer.getByRole('link', { name: 'Meu app' }), mode)).toBe(true)
    expect(precedes(mode, drawer.getByRole('button', { name: 'Procurar' }))).toBe(true)
  })
})
