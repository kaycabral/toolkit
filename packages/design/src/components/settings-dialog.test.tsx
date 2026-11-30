import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { act, fireEvent, render, renderHook, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useHashSection } from '../hooks/use-hash-section'
import {
  matchSections,
  SettingsDialog,
  type SettingsDialogSection,
  SettingsEmpty,
  SettingsGroup,
  SettingsItem,
} from './settings-dialog'

type Key = 'profile' | 'billing'

function Icon({ className }: { className?: string }) {
  return <svg className={className} />
}

const SECTIONS: readonly SettingsDialogSection<Key>[] = [
  { key: 'profile', label: 'Profile', description: 'Your name and photo.', icon: Icon },
  { key: 'billing', label: 'Billing' },
]

describe('SettingsDialog', () => {
  it('opens on the first section by default and switches sections (uncontrolled)', async () => {
    const onValueChange = vi.fn()
    render(
      <SettingsDialog defaultOpen sections={SECTIONS} onValueChange={onValueChange}>
        body
      </SettingsDialog>,
    )
    expect(screen.getByRole('dialog', { name: 'Configurações' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Profile' })).toHaveTextContent(
      'Your name and photo.',
    )
    expect(screen.getByRole('button', { name: 'Profile' })).toHaveAttribute('aria-current', 'page')

    await userEvent.click(screen.getByRole('button', { name: 'Billing' }))
    expect(onValueChange).toHaveBeenCalledWith('billing')
    expect(screen.getByRole('region', { name: 'Billing' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Billing' })).toHaveAttribute('aria-current', 'page')
  })

  it('fades only the nav edges that hide sections (phone strip)', () => {
    render(<SettingsDialog defaultOpen sections={SECTIONS} labels={{ nav: 'Seções' }} />)
    const nav = screen.getByRole('navigation', { name: 'Seções' })
    expect(nav).not.toHaveAttribute('data-fade-end')
    expect(nav.style.maskImage).toBe('')
    // jsdom has no layout: a 120px strip over 300px of sections.
    Object.defineProperty(nav, 'clientWidth', { configurable: true, value: 120 })
    Object.defineProperty(nav, 'scrollWidth', { configurable: true, value: 300 })
    fireEvent.scroll(nav)
    expect(nav).toHaveAttribute('data-fade-end')
    expect(nav).not.toHaveAttribute('data-fade-start')
    expect(nav.style.maskImage).toContain('transparent 100%')
    nav.scrollLeft = 180
    fireEvent.scroll(nav)
    expect(nav).toHaveAttribute('data-fade-start')
    expect(nav).not.toHaveAttribute('data-fade-end')
  })

  it('follows the controlled value and custom labels', () => {
    render(
      <SettingsDialog
        open
        sections={SECTIONS}
        value="billing"
        labels={{ title: 'Settings', nav: 'Sections' }}
      >
        body
      </SettingsDialog>,
    )
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Sections' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Billing' })).toHaveAttribute('aria-current', 'page')
  })

  it('filters the nav, opens the first match on Enter and clears the search', async () => {
    const onValueChange = vi.fn()
    render(
      <SettingsDialog
        defaultOpen
        sections={[...SECTIONS, { key: 'profile', label: 'Pagamentos', keywords: ['cartão'] }]}
        onValueChange={onValueChange}
      />,
    )
    const search = screen.getByRole('searchbox', { name: 'Buscar configurações' })
    const nav = screen.getByRole('navigation', { name: 'Seções de configuração' })
    await userEvent.type(search, 'cartao')
    expect(
      within(nav)
        .getAllByRole('button')
        .map((b) => b.textContent),
    ).toEqual(['Pagamentos'])
    await userEvent.type(search, '{Enter}')
    expect(onValueChange).toHaveBeenLastCalledWith('profile')

    await userEvent.click(screen.getByRole('button', { name: 'Limpar busca' }))
    expect(search).toHaveValue('')
    expect(search).toHaveFocus()

    await userEvent.type(search, 'zzz')
    expect(within(nav).getByRole('status')).toHaveTextContent('Nada encontrado')
    // Escape clears the search first and keeps the dialog open.
    await userEvent.keyboard('{Escape}')
    expect(search).toHaveValue('')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('closes on Escape when the search is empty', async () => {
    const onOpenChange = vi.fn()
    render(<SettingsDialog open onOpenChange={onOpenChange} sections={SECTIONS} />)
    await userEvent.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('draws groups with only an action, or no heading, and rows without a control', () => {
    render(
      <>
        <SettingsGroup action={<button type="button">Ação</button>}>
          <SettingsItem label="Somente leitura" />
        </SettingsGroup>
        <SettingsGroup>
          <SettingsItem label="Outra" />
        </SettingsGroup>
      </>,
    )
    expect(screen.getByRole('button', { name: 'Ação' })).toBeInTheDocument()
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
    expect(screen.getByText('Somente leitura')).toBeInTheDocument()
    expect(screen.getByText('Outra')).toBeInTheDocument()
  })

  it('lets Escape undo a field edit instead of closing', async () => {
    const onOpenChange = vi.fn()
    render(
      <SettingsDialog open onOpenChange={onOpenChange} sections={SECTIONS}>
        <label htmlFor="f">Campo</label>
        <input id="f" defaultValue="a" />
      </SettingsDialog>,
    )
    const field = screen.getByLabelText('Campo')
    await userEvent.type(field, 'b')
    await userEvent.keyboard('{Escape}')
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('separates section groups with a divider', () => {
    render(
      <SettingsDialog
        defaultOpen
        sections={[
          { key: 'profile', label: 'Profile', group: 'a' },
          { key: 'billing', label: 'Billing', group: 'b' },
        ]}
      />,
    )
    const nav = screen.getByRole('navigation', { name: 'Seções de configuração' })
    expect(within(nav).getAllByRole('separator')).toHaveLength(1)
  })

  it('reports close through onOpenChange', async () => {
    const onOpenChange = vi.fn()
    render(<SettingsDialog open onOpenChange={onOpenChange} sections={SECTIONS} />)
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('has no a11y violations', async () => {
    render(
      <SettingsDialog defaultOpen sections={SECTIONS}>
        <SettingsGroup title="Geral">
          <SettingsItem label="Tema" description="Claro ou escuro">
            <button type="button">x</button>
          </SettingsItem>
        </SettingsGroup>
      </SettingsDialog>,
    )
    await expectNoA11yViolations(document.body)
  })
})

describe('settings rows', () => {
  it('labels the control, stacks large ones and lists a variable set of rows', () => {
    render(
      <>
        <SettingsGroup title="Perfil">
          <SettingsItem label="Nome" htmlFor="name">
            <input id="name" />
          </SettingsItem>
          <SettingsItem label="Mensagem" htmlFor="msg" layout="stacked">
            <textarea id="msg" />
          </SettingsItem>
        </SettingsGroup>
        <SettingsGroup title="Unidades" listLabel="Unidades">
          <SettingsItem as="li" label="Centro" leading={<span>ícone</span>} />
          <SettingsItem as="li" label="Zona Sul" />
        </SettingsGroup>
        <SettingsGroup title="Regras">
          <SettingsEmpty>Nenhuma regra ainda.</SettingsEmpty>
        </SettingsGroup>
      </>,
    )
    expect(screen.getByLabelText('Nome')).toBeInTheDocument()
    expect(screen.getByLabelText('Mensagem')).toBeInTheDocument()
    expect(
      within(screen.getByRole('list', { name: 'Unidades' })).getAllByRole('listitem'),
    ).toHaveLength(2)
    expect(screen.getByText('Nenhuma regra ainda.')).toBeInTheDocument()
    expect(screen.getByText('ícone')).toBeInTheDocument()
  })
})

describe('matchSections', () => {
  const S = [
    { key: 'geral', label: 'Geral', keywords: ['aparência', 'tema'] },
    { key: 'conexoes', label: 'Conexões', keywords: ['open finance'] },
    { key: 'regras', label: 'Regras', keywords: ['categoria'] },
  ] as const
  const keys = (q: string) => matchSections(S, q).map((s) => s.key)

  it('ignores case, accents and plurals, by word prefix; needs every word', () => {
    expect(keys('  ')).toEqual(['geral', 'conexoes', 'regras'])
    expect(keys('APARENCIA')).toEqual(['geral'])
    expect(keys('conexão')).toEqual(['conexoes'])
    expect(keys('conexo')).toEqual(['conexoes'])
    expect(keys('regra')).toEqual(['regras'])
    expect(keys('categorias')).toEqual(['regras'])
    expect(keys('open finance')).toEqual(['conexoes'])
    expect(keys('open tema')).toEqual([])
  })
})

describe('useHashSection', () => {
  afterEach(() => window.history.replaceState(null, '', '/'))

  it('reads the section from the hash and ignores unknown keys', () => {
    window.history.replaceState(null, '', '/page?x=1#settings/billing')
    const { result } = renderHook(() => useHashSection<Key>('settings', ['profile', 'billing']))
    expect(result.current.section).toBe('billing')

    act(() => {
      window.location.hash = '#settings/nope'
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(result.current.section).toBeNull()

    act(() => {
      window.location.hash = '#settings/'
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(result.current.section).toBeNull()

    act(() => {
      window.location.hash = '#other/profile'
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(result.current.section).toBeNull()
  })

  it('open rewrites the hash and close clears it keeping path and query', () => {
    window.history.replaceState(null, '', '/page?x=1')
    const { result } = renderHook(() => useHashSection('settings'))
    expect(result.current.section).toBeNull()

    act(() => result.current.open('profile'))
    expect(result.current.section).toBe('profile')
    expect(window.location.hash).toBe('#settings/profile')

    act(() => result.current.close())
    expect(result.current.section).toBeNull()
    expect(window.location.pathname + window.location.search + window.location.hash).toBe(
      '/page?x=1',
    )
  })

  it('keeps history.state in open/close and re-states fragment navigations', () => {
    window.history.replaceState({ router: 'tree' }, '', '/page')
    const { result } = renderHook(() => useHashSection('settings'))
    act(() => result.current.open('profile'))
    expect(window.history.state).toEqual({ router: 'tree' })
    act(() => result.current.close())
    expect(window.history.state).toEqual({ router: 'tree' })

    const replaceState = vi.spyOn(window.history, 'replaceState')
    act(() => {
      window.location.hash = '#other/x'
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(replaceState).not.toHaveBeenCalled()
    act(() => {
      window.location.hash = '#settings/billing'
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    // Setting location.hash pushed a new entry; the hook re-states it as is.
    expect(replaceState).toHaveBeenCalledWith(
      window.history.state,
      '',
      expect.stringMatching(/\/page#settings\/billing$/),
    )
    expect(result.current.section).toBe('billing')
    replaceState.mockRestore()
  })

  it('drives a SettingsDialog end to end', async () => {
    window.history.replaceState(null, '', '/#settings/billing')
    function App() {
      const { section, open, close } = useHashSection<Key>('settings', ['profile', 'billing'])
      return (
        <SettingsDialog
          open={section !== null}
          onOpenChange={(o) => (o ? undefined : close())}
          sections={SECTIONS}
          value={section ?? 'profile'}
          onValueChange={open}
        />
      )
    }
    render(<App />)
    expect(screen.getByRole('region', { name: 'Billing' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Profile' }))
    expect(window.location.hash).toBe('#settings/profile')
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(window.location.hash).toBe('')
    expect(React.isValidElement(<App />)).toBe(true)
  })
})
