import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Lock, type LucideIcon, Package, Tag, Users } from 'lucide-react'
import { forwardRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import type { NavItem, NavSection } from '../lib/nav'
import { AppShell } from './app-shell'
import { Field } from './field'
import { Kbd } from './kbd'
import { List } from './list'
import { SidebarProvider } from './sidebar-core'
import { SidebarMenuButton } from './sidebar-menu'
import { Tabs, TabsList, TabsTrigger } from './tabs'

function shell(sections: NavSection[], onLink = vi.fn()) {
  render(
    <AppShell
      sections={sections}
      pathname="/customers"
      renderNavLink={(item: NavItem, { children }) => (
        <a
          href={item.href}
          onClick={(event) => {
            event.preventDefault()
            onLink()
          }}
        >
          {children}
        </a>
      )}
    >
      <main>conteúdo</main>
    </AppShell>,
  )
  return onLink
}

describe('nav row actions', () => {
  it('runs a single action without following the row link', async () => {
    const onSelect = vi.fn()
    const onLink = shell([
      {
        label: '',
        items: [
          {
            href: '/customers',
            label: 'Clientes',
            icon: Users,
            match: 'prefix',
            rowActions: {
              label: 'Novo em Clientes',
              items: [{ label: 'Novo cliente', onSelect }],
            },
          },
        ],
      },
    ])
    expect(screen.getByRole('link', { name: 'Clientes' })).toBeInTheDocument()
    const button = screen.getByRole('button', { name: 'Novo em Clientes' })
    expect(within(screen.getByRole('link', { name: 'Clientes' })).queryByRole('button')).toBeNull()
    expect(button).toHaveClass('opacity-0', 'size-6', 'hover:bg-nav-row-hover')
    await userEvent.click(button)
    expect(onSelect).toHaveBeenCalledOnce()
    expect(onLink).not.toHaveBeenCalled()
  })

  it('opens a menu for several actions, with separators', async () => {
    const onItem = vi.fn()
    const onCategory = vi.fn()
    const onLink = shell([
      {
        label: '',
        items: [
          {
            href: '/catalog',
            label: 'Catálogo',
            icon: Package,
            match: 'prefix',
            rowActions: {
              label: 'Novo em Catálogo',
              items: [
                { label: 'Item', icon: Package, onSelect: onItem },
                { label: 'Categoria', icon: Tag, onSelect: onCategory, separatorBefore: true },
                { label: 'Escanear', onSelect: vi.fn() },
              ],
            },
          },
        ],
      },
    ])
    await userEvent.click(screen.getByRole('button', { name: 'Novo em Catálogo' }))
    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(screen.getByRole('separator')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('menuitem', { name: 'Categoria' }))
    expect(onCategory).toHaveBeenCalledOnce()
    expect(onItem).not.toHaveBeenCalled()
    expect(onLink).not.toHaveBeenCalled()
  })

  it('takes the place of the trailing icon while revealed', () => {
    const Mark: LucideIcon = forwardRef(({ className }, ref) => (
      <svg ref={ref} role="img" aria-label="Bloqueado" className={className} />
    ))
    Mark.displayName = 'Mark'
    const row = { icon: Users, trailingIcon: Mark, match: 'prefix' } as const
    shell([
      {
        label: '',
        items: [
          {
            ...row,
            href: '/plans',
            label: 'Planos',
            rowActions: { label: 'Novo em Planos', items: [{ label: 'Plano', onSelect: vi.fn() }] },
          },
          { ...row, href: '/reports', label: 'Relatórios' },
        ],
      },
    ])
    const lock = (name: RegExp) => within(screen.getByRole('link', { name })).getByRole('img')
    expect(lock(/Planos/)).toHaveClass('group-hover/menu-item:opacity-0')
    expect(lock(/Relatórios/)).not.toHaveClass('group-hover/menu-item:opacity-0')
  })

  it('is absent on phones', async () => {
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 375 })
    try {
      shell([
        {
          label: '',
          items: [
            {
              href: '/customers',
              label: 'Clientes',
              icon: Users,
              trailingIcon: Lock,
              match: 'prefix',
              rowActions: {
                label: 'Novo em Clientes',
                items: [{ label: 'Novo cliente', onSelect: vi.fn() }],
              },
            },
          ],
        },
        {
          label: 'Mais',
          items: [{ href: '/plans', label: 'Planos', icon: Tag, match: 'prefix' }],
        },
      ])
      await userEvent.click(screen.getByRole('button', { name: /menu|navega/i }))
      expect(screen.getAllByText('Clientes').length).toBeGreaterThan(0)
      expect(screen.queryByRole('button', { name: 'Novo em Clientes' })).toBeNull()
      expect(screen.getByRole('group', { name: 'Mais' })).toHaveClass('pt-1')
    } finally {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1024,
      })
    }
  })

  it('renders nothing without actions', () => {
    shell([
      {
        label: '',
        items: [
          {
            href: '/customers',
            label: 'Clientes',
            icon: Users,
            match: 'prefix',
            rowActions: { label: 'Novo', items: [] },
          },
        ],
      },
    ])
    expect(screen.queryByRole('button', { name: 'Novo' })).toBeNull()
  })
})

describe('Claude row fills', () => {
  it('uses the nav row tokens and reveals shortcut hints on hover', () => {
    render(
      <SidebarProvider>
        <SidebarMenuButton isActive>
          <span>Procurar</span>
          <Kbd>Ctrl K</Kbd>
        </SidebarMenuButton>
      </SidebarProvider>,
    )
    const button = screen.getByRole('button')
    expect(button).toHaveAttribute('data-active', 'true')
    expect(button).toHaveClass(
      'hover:bg-nav-row-hover',
      'aria-expanded:bg-nav-row-hover',
      'data-[active=true]:bg-nav-row-selected',
      'data-[active=true]:hover:bg-[image:linear-gradient(var(--nav-row-hover),var(--nav-row-hover))]',
      '[&_[data-slot=kbd]]:opacity-0',
      'hover:[&_[data-slot=kbd]]:opacity-100',
      'focus-visible:[&_[data-slot=kbd]]:opacity-100',
    )
    expect(button).not.toHaveClass('hover:bg-sidebar-accent')
  })
})

describe('Claude line tabs', () => {
  it('keeps the text color on hover and shows a muted underline', () => {
    render(
      <Tabs defaultValue="a">
        <TabsList variant="line">
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
      </Tabs>,
    )
    const trigger = screen.getByRole('tab', { name: 'B' })
    expect(trigger).toHaveClass(
      'group-data-[variant=line]/tabs-list:text-foreground',
      'group-data-[variant=line]/tabs-list:font-normal',
      'group-data-[variant=line]/tabs-list:data-[state=active]:font-medium',
      'group-data-[variant=line]/tabs-list:not-data-[state=active]:hover:after:bg-muted-foreground',
      'group-data-[variant=line]/tabs-list:not-data-[state=active]:hover:after:opacity-60',
    )
    expect(trigger).not.toHaveClass('group-data-[variant=line]/tabs-list:hover:text-foreground')
  })
})

describe('Field spacing', () => {
  it('puts 8px between label and control when vertical only', () => {
    render(
      <>
        <Field aria-label="vertical">a</Field>
        <Field aria-label="horizontal" orientation="horizontal">
          b
        </Field>
      </>,
    )
    const vertical = screen.getByRole('group', { name: 'vertical' })
    const horizontal = screen.getByRole('group', { name: 'horizontal' })
    expect(vertical).toHaveClass('gap-2')
    expect(vertical).not.toHaveClass('gap-3')
    expect(horizontal).toHaveClass('gap-3')
  })
})

describe('List keepHeaderWhenEmpty', () => {
  const props = {
    items: [] as string[],
    getKey: (item: string) => item,
    renderItem: (item: string) => ({ title: item }),
    header: <div>Abas</div>,
    empty: { title: 'Nada aqui' },
  }

  it('hides the header when truly empty by default', () => {
    render(<List {...props} />)
    expect(screen.queryByText('Abas')).toBeNull()
    expect(screen.getByText('Nada aqui')).toBeInTheDocument()
  })

  it('keeps the header above the empty state when asked', () => {
    render(<List {...props} keepHeaderWhenEmpty />)
    expect(screen.getByText('Abas')).toBeInTheDocument()
    expect(screen.getByText('Nada aqui')).toBeInTheDocument()
  })

  it('keeps only the header when there is no empty state', () => {
    render(<List {...props} empty={undefined} keepHeaderWhenEmpty />)
    expect(screen.getByText('Abas')).toBeInTheDocument()
  })

  it('falls back to the plain empty state without a header', () => {
    render(<List {...props} header={undefined} keepHeaderWhenEmpty />)
    expect(screen.getByText('Nada aqui')).toBeInTheDocument()
  })
})
