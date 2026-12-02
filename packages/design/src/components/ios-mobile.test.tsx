import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Bell, Trash2 } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'

import { ActionSheet } from './action-sheet'
import { AppBarButton } from './app-bar'
import { GroupedList, GroupedListItem } from './grouped-list'
import { MobileHeader } from './mobile-header'
import { SearchInput } from './search-input'
import { Switch } from './switch'

describe('MobileHeader', () => {
  it('centers the title between the 44pt buttons', async () => {
    const { container } = render(
      <MobileHeader
        title="Configurações"
        start={<AppBarButton aria-label="Fechar">x</AppBarButton>}
        end={<AppBarButton aria-label="Sobre">i</AppBarButton>}
      />,
    )
    expect(screen.getByRole('heading', { name: 'Configurações' })).toHaveClass('text-center')
    expect(screen.getByRole('button', { name: 'Fechar' })).toHaveClass('size-11')
    await expectNoA11yViolations(container)
  })

  it('renders without a title', () => {
    render(<MobileHeader end={<AppBarButton aria-label="Mais">…</AppBarButton>} />)
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mais' })).toBeInTheDocument()
  })
})

describe('GroupedList', () => {
  it('renders interactive, value, check, switch and destructive rows', async () => {
    const onProfile = vi.fn()
    const { container } = render(
      <GroupedList title="Conta" footer="Alterações valem para todos os dispositivos.">
        <GroupedListItem icon={<Bell />} accessory="chevron" onClick={onProfile}>
          Perfil
        </GroupedListItem>
        <GroupedListItem
          value="Plano Team"
          description="Mensal"
          accessory="chevron"
          onClick={vi.fn()}
        >
          Cobrança
        </GroupedListItem>
        <GroupedListItem accessory="check">Pessoal</GroupedListItem>
        <GroupedListItem accessory={<Switch aria-label="Notificações" />}>
          Notificações
        </GroupedListItem>
        <GroupedListItem destructive onClick={vi.fn()}>
          Sair
        </GroupedListItem>
      </GroupedList>,
    )
    expect(screen.getByRole('heading', { name: 'Conta' })).toBeInTheDocument()
    expect(screen.getByText('Alterações valem para todos os dispositivos.')).toBeInTheDocument()
    expect(screen.getByText('Plano Team')).toBeInTheDocument()
    expect(screen.getByText('Mensal')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sair' })).toHaveClass('text-destructive')
    expect(screen.queryByRole('button', { name: 'Pessoal' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Perfil' }))
    expect(onProfile).toHaveBeenCalled()
    await userEvent.click(screen.getByRole('switch', { name: 'Notificações' }))
    expect(screen.getByRole('switch', { name: 'Notificações' })).toBeChecked()
    await expectNoA11yViolations(container)
  })

  it('renders a bare card without title or footer', () => {
    render(
      <GroupedList aria-label="Atalhos">
        <GroupedListItem>Item</GroupedListItem>
      </GroupedList>,
    )
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
    expect(screen.getByRole('listitem')).toHaveTextContent('Item')
  })
})

describe('ActionSheet', () => {
  it('closes and runs the picked action', async () => {
    const onOpenChange = vi.fn()
    const onDelete = vi.fn()
    render(
      <ActionSheet
        open
        onOpenChange={onOpenChange}
        title="Conversa"
        description="Esta ação não pode ser desfeita."
        actions={[
          { label: 'Renomear', onSelect: vi.fn() },
          { label: 'Arquivar', onSelect: vi.fn(), disabled: true },
          { label: 'Excluir', icon: <Trash2 />, onSelect: onDelete, destructive: true },
        ]}
      />,
    )
    const dialog = screen.getByRole('dialog', { name: 'Conversa' })
    expect(dialog).toHaveAccessibleDescription('Esta ação não pode ser desfeita.')
    expect(screen.getByRole('button', { name: 'Arquivar' })).toBeDisabled()
    const remove = screen.getByRole('button', { name: 'Excluir' })
    expect(remove).toHaveClass('text-destructive')
    await userEvent.click(remove)
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(onDelete).toHaveBeenCalled()
    await expectNoA11yViolations(dialog)
  })

  it('dismisses from the cancel row', async () => {
    const onOpenChange = vi.fn()
    render(
      <ActionSheet
        open
        onOpenChange={onOpenChange}
        title="Foto"
        cancelLabel="Fechar"
        actions={[{ label: 'Tirar foto', onSelect: vi.fn() }]}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('defaults the cancel label', () => {
    render(<ActionSheet open onOpenChange={vi.fn()} title="Foto" actions={[]} />)
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument()
  })
})

describe('SearchInput', () => {
  it('is a labelled search box', async () => {
    const { container } = render(<SearchInput aria-label="Pesquisar" placeholder="Pesquisar" />)
    const box = screen.getByRole('searchbox', { name: 'Pesquisar' })
    await userEvent.type(box, 'gmail')
    expect(box).toHaveValue('gmail')
    await expectNoA11yViolations(container)
  })
})

describe('GroupedListItem render', () => {
  it('renders the row as the app link', async () => {
    const { container } = render(
      <GroupedList title="Conta">
        <GroupedListItem
          accessory="chevron"
          render={({ className, children }) => (
            <a href="/conta" className={className}>
              {children}
            </a>
          )}
        >
          Perfil
        </GroupedListItem>
      </GroupedList>,
    )
    expect(screen.getByRole('link', { name: /Perfil/ })).toHaveAttribute('href', '/conta')
    await expectNoA11yViolations(container)
  })
})
