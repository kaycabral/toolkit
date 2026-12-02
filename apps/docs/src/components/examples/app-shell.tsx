'use client'

import {
  AppShell,
  DropdownMenuItem,
  Main,
  PageHeader,
  UserMenu,
  type NavSection,
} from '@cbrl/design'
import { FolderKanban, Inbox, LayoutDashboard, LogOut, Plus, Settings } from 'lucide-react'
import { useState } from 'react'

const SECTIONS: NavSection[] = [
  {
    label: 'Geral',
    items: [
      { href: '/painel', label: 'Painel', icon: LayoutDashboard, match: 'prefix' },
      { href: '/projetos', label: 'Projetos', icon: FolderKanban, match: 'prefix' },
      { href: '/caixa', label: 'Caixa de entrada', icon: Inbox, match: 'prefix' },
    ],
  },
]

const ACCOUNT = { name: 'Ada Lovelace', secondary: 'ada@exemplo.com' }

/** AppShell inside a fixed-height frame; `transform-gpu` contains its fixed chrome. */
export function AppShellExample() {
  const [pathname, setPathname] = useState('/painel')
  const current = SECTIONS[0]?.items.find((item) => item.href === pathname)

  return (
    <div className="not-prose border-border-subtle relative my-6 h-[520px] transform-gpu overflow-hidden rounded-xl border">
      <AppShell
        sections={SECTIONS}
        pathname={pathname}
        renderNavLink={(item, { onNavigate, children }) => (
          <a
            href={`#${item.href}`}
            onClick={(event) => {
              event.preventDefault()
              setPathname(item.href)
              onNavigate()
            }}
          >
            {children}
          </a>
        )}
        primaryAction={{ label: 'Criar', icon: Plus, onSelect: () => setPathname('/projetos') }}
        footer={
          <UserMenu {...ACCOUNT} triggerLabel="Conta" align="start">
            <DropdownMenuItem>
              <Settings />
              Configurações
            </DropdownMenuItem>
            <DropdownMenuItem>
              <LogOut />
              Sair
            </DropdownMenuItem>
          </UserMenu>
        }
      >
        <Main>
          <PageHeader title={current?.label ?? 'Painel'} description="Conteúdo da rota atual." />
        </Main>
      </AppShell>
    </div>
  )
}
