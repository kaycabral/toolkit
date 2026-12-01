import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { openHashSection, useHashSection } from './use-hash-section'

function Probe() {
  const { section, close } = useHashSection('configuracoes', ['conta', 'contas'])
  return (
    <>
      <output aria-label="seção">{section ?? 'fechado'}</output>
      <button type="button" onClick={close}>
        fechar
      </button>
      <a href="#configuracoes/conta">abrir conta</a>
      <a href="#configuracoes/contas">abrir contas</a>
      <a href="/outra">fora</a>
    </>
  )
}

const shown = () => screen.getByLabelText('seção').textContent

describe('useHashSection reopening', () => {
  afterEach(() => window.history.replaceState(null, '', '/'))

  it('opens from code even when the hash already names the closed section', async () => {
    render(<Probe />)
    act(() => openHashSection('configuracoes', 'conta'))
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
    expect(shown()).toBe('conta')

    await userEvent.click(screen.getByRole('button', { name: 'fechar' }))
    expect(shown()).toBe('fechado')
    // A server refresh puts the stored URL (with the hash) back, silently.
    window.history.replaceState(null, '', '/#configuracoes/conta')
    expect(shown()).toBe('fechado')

    act(() => openHashSection('configuracoes', 'conta'))
    expect(shown()).toBe('conta')
  })

  it('reopens from a link to the hash the URL already holds', async () => {
    render(<Probe />)
    window.history.replaceState(null, '', '/#configuracoes/conta')
    await userEvent.click(screen.getByRole('button', { name: 'fechar' }))
    window.history.replaceState(null, '', '/#configuracoes/conta')
    await userEvent.click(screen.getByRole('link', { name: 'abrir conta' }))
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
    expect(shown()).toBe('conta')
  })

  it('ignores links elsewhere and lets a new section open through hashchange', async () => {
    render(<Probe />)
    window.history.replaceState(null, '', '/#configuracoes/conta')
    await userEvent.click(screen.getByRole('link', { name: 'abrir contas' }))
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
    expect(shown()).toBe('contas')
    await userEvent.click(screen.getByRole('button', { name: 'fechar' }))
    await userEvent.click(screen.getByRole('link', { name: 'fora' }))
    expect(shown()).toBe('fechado')
  })
})
