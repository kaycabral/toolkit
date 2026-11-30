import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { describe, expect, it } from 'vitest'

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuDrill,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from './dropdown-menu'

function Menu() {
  return (
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger>Ações</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Conta</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            Editar
            <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive">Excluir</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked>Mostrar arquivados</DropdownMenuCheckboxItem>
        <DropdownMenuRadioGroup value="recentes">
          <DropdownMenuRadioItem value="recentes">Recentes</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="az">A–Z</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Mais</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>Duplicar</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

describe('DropdownMenu', () => {
  it('renders items, variants, checkbox, radio and submenu when open', () => {
    render(<Menu />)
    expect(screen.getByRole('menuitem', { name: /Editar/ })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Excluir' })).toHaveAttribute(
      'data-variant',
      'destructive',
    )
    expect(screen.getByRole('menuitemcheckbox', { name: 'Mostrar arquivados' })).toHaveAttribute(
      'data-state',
      'checked',
    )
    expect(screen.getByRole('menuitemradio', { name: 'Recentes' })).toHaveAttribute(
      'data-state',
      'checked',
    )
    // SubTrigger is itself a menuitem; its SubContent only mounts on open
    // (pointer-driven positioning), which is an app-level E2E concern.
    expect(screen.getByRole('menuitem', { name: 'Mais' })).toBeInTheDocument()
  })

  it('has no accessibility violations while open', async () => {
    render(<Menu />)
    await expectNoA11yViolations(document.body)
  })

  it('marks the creation item with the highlight variant', () => {
    render(
      <DropdownMenu open>
        <DropdownMenuTrigger>Abrir</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem variant="highlight">Novo negócio…</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    expect(screen.getByRole('menuitem', { name: 'Novo negócio…' })).toHaveAttribute(
      'data-variant',
      'highlight',
    )
  })

  it('reopens collapsed after a pick inside a drill closed it', async () => {
    const user = userEvent.setup()
    function Picker() {
      const [value, setValue] = React.useState('padrao')
      return (
        <DropdownMenu>
          <DropdownMenuTrigger>Filtros</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Selecionar</DropdownMenuItem>
            <DropdownMenuDrill label="Ordenar por" value={value}>
              <DropdownMenuRadioGroup value={value} onValueChange={setValue}>
                <DropdownMenuRadioItem value="padrao">Padrão</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="az">Alfabética</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuDrill>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
    render(<Picker />)
    await user.click(screen.getByRole('button', { name: 'Filtros' }))
    await user.click(screen.getByRole('menuitem', { name: /Ordenar por/ }))
    await user.click(screen.getByRole('menuitemradio', { name: 'Alfabética' }))
    await user.click(screen.getByRole('button', { name: 'Filtros' }))
    expect(screen.getByRole('menu')).not.toHaveAttribute('data-drill')
    expect(screen.getByRole('menuitem', { name: /Ordenar por\s*az/ })).toBeInTheDocument()
  })

  it('renders a portal of its own', () => {
    render(
      <DropdownMenu open>
        <DropdownMenuPortal>
          <span>no portal</span>
        </DropdownMenuPortal>
      </DropdownMenu>,
    )
    expect(screen.getByText('no portal')).toBeInTheDocument()
  })

  it('expands a drill in place of the whole menu and collapses it back', async () => {
    const user = userEvent.setup()
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>Filtros</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Selecionar</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuDrill label="Ordenar por" value="Padrão">
            <DropdownMenuRadioGroup value="padrao">
              <DropdownMenuRadioItem value="padrao">Padrão</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="az">Alfabética</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuDrill>
          <DropdownMenuDrill label="Sem valor">
            <DropdownMenuItem>Opção</DropdownMenuItem>
          </DropdownMenuDrill>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    expect(screen.queryByRole('menuitemradio', { name: 'Alfabética' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('menuitem', { name: /Ordenar por/ }))
    expect(screen.getByRole('menuitemradio', { name: 'Alfabética' })).toBeVisible()
    // The rest of the menu is hidden by CSS keyed on these markers (no CSS in jsdom).
    expect(screen.getByRole('menu')).toHaveAttribute('data-drill')
    expect(screen.getByRole('menuitem', { name: 'Selecionar' })).not.toHaveAttribute(
      'data-drill-open',
    )
    await expectNoA11yViolations(document.body)

    await user.click(screen.getByRole('menuitem', { name: /Ordenar por/ }))
    expect(screen.queryByRole('menuitemradio', { name: 'Alfabética' })).not.toBeInTheDocument()
    expect(screen.getByRole('menu')).not.toHaveAttribute('data-drill')
  })
})
