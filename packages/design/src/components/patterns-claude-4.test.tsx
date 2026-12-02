import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Home, Star } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'

import { CodeBlock } from './code-block'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from './dropdown-menu'
import { GoogleIcon } from './icons/google-icon'
import { Prose } from './prose'
import { SocialButton } from './social-button'
import { IconPicker, SwatchPicker } from './swatch-picker'

describe('SwatchPicker', () => {
  it('selects with click and arrow keys', async () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <SwatchPicker
        aria-label="Cor"
        defaultValue="red"
        onValueChange={onValueChange}
        options={[
          { value: 'red', label: 'Vermelho', color: '#dc2626' },
          { value: 'blue', label: 'Azul', color: '#2563eb' },
          { value: 'gray', label: 'Cinza', color: '#6b7280', disabled: true },
        ]}
      />,
    )
    expect(screen.getByRole('radiogroup', { name: 'Cor' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Vermelho' })).toBeChecked()
    await userEvent.click(screen.getByRole('radio', { name: 'Vermelho' }))
    // Re-clicking the selected swatch is a no-op.
    expect(onValueChange).not.toHaveBeenCalled()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: 'Azul' })).toHaveFocus()
    await userEvent.keyboard(' ')
    expect(onValueChange).toHaveBeenLastCalledWith('blue')
    expect(screen.getByRole('radio', { name: 'Cinza' })).toBeDisabled()
    await expectNoA11yViolations(container)
  })
})

describe('IconPicker', () => {
  it('selects an icon', async () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <IconPicker
        aria-label="Ícone"
        onValueChange={onValueChange}
        options={[
          { value: 'home', label: 'Casa', icon: Home },
          { value: 'star', label: 'Estrela', icon: Star },
        ]}
      />,
    )
    await userEvent.click(screen.getByRole('radio', { name: 'Estrela' }))
    expect(onValueChange).toHaveBeenCalledWith('star')
    await expectNoA11yViolations(container)
  })

  it('lays out a fixed number of columns with typed values', async () => {
    const picked: Array<'home' | 'star'> = []
    render(
      <IconPicker<'home' | 'star'>
        aria-label="Ícone"
        columns={2}
        onValueChange={(v) => picked.push(v)}
        options={[
          { value: 'home', label: 'Casa', icon: Home },
          { value: 'star', label: 'Estrela', icon: Star },
        ]}
      />,
    )
    expect(screen.getByRole('radiogroup', { name: 'Ícone' })).toHaveStyle({
      gridTemplateColumns: 'repeat(2, auto)',
    })
    await userEvent.click(screen.getByRole('radio', { name: 'Casa' }))
    expect(picked).toEqual(['home'])
  })

  it('swatches support columns too', () => {
    render(
      <SwatchPicker
        aria-label="Cor"
        columns={6}
        options={[{ value: 'red', label: 'Vermelho', color: '#dc2626' }]}
      />,
    )
    expect(screen.getByRole('radiogroup', { name: 'Cor' })).toHaveStyle({
      gridTemplateColumns: 'repeat(6, auto)',
    })
  })
})

describe('Prose', () => {
  it('renders long-form content', async () => {
    const { container } = render(
      <Prose>
        <h2>Título</h2>
        <p>
          Texto com <code>código</code> e <a href="/x">link</a>.
        </p>
      </Prose>,
    )
    expect(screen.getByRole('heading', { name: 'Título' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})

describe('CodeBlock', () => {
  it('copies the code and resets the label', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const writeText = vi.spyOn(navigator.clipboard, 'writeText')
    const { container } = render(<CodeBlock code="pnpm test" language="bash" />)
    expect(screen.getByText('bash')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Copiar' }))
    expect(writeText).toHaveBeenCalledWith('pnpm test')
    expect(screen.getByRole('button', { name: 'Copiado' })).toBeInTheDocument()
    await vi.advanceTimersByTimeAsync(2100)
    expect(await screen.findByRole('button', { name: 'Copiar' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
    vi.useRealTimers()
  })

  it('clears the timer on unmount', async () => {
    const { unmount } = render(<CodeBlock code="x" copyLabel="Copy" copiedLabel="Copied" />)
    await userEvent.click(screen.getByRole('button', { name: 'Copy' }))
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument()
    unmount()
  })
})

describe('SocialButton', () => {
  it('renders the provider mark and label', async () => {
    const onClick = vi.fn()
    const { container } = render(
      <SocialButton icon={<GoogleIcon />} onClick={onClick}>
        Continuar com Google
      </SocialButton>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Continuar com Google' }))
    expect(onClick).toHaveBeenCalled()
    await expectNoA11yViolations(container)
  })
})

describe('DropdownMenu polish', () => {
  it('keeps the checked item and the submenu trigger', async () => {
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem checked>Opus</DropdownMenuCheckboxItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Mais modelos</DropdownMenuSubTrigger>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
    expect(screen.getByRole('menuitemcheckbox', { name: 'Opus' })).toBeChecked()
    expect(screen.getByRole('menuitem', { name: 'Mais modelos' })).toBeInTheDocument()
  })
})
