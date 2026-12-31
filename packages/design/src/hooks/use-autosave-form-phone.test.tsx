import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { SettingsDialog } from '../components/settings-dialog'
import { useAutosaveForm, type AutosaveResult } from './use-autosave-form'

vi.mock('sonner', () => ({ toast: { success: vi.fn() } }))

const setWidth = (value: number) =>
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value })

function Profile({ submit }: { submit: (data: FormData) => Promise<AutosaveResult> }) {
  const { formProps, saveAction, saveSoon } = useAutosaveForm({ submit, successMessage: 'Salvo.' })
  return (
    <form {...formProps}>
      {saveAction}
      <label htmlFor="name">Nome</label>
      <input id="name" name="name" defaultValue="Ana" required />
      <label htmlFor="kind">Tipo</label>
      <select id="kind" name="kind" defaultValue="a" onChange={saveSoon}>
        <option value="a">A</option>
        <option value="b">B</option>
      </select>
      <button type="button">fora</button>
    </form>
  )
}

function renderSettings(submit: (data: FormData) => Promise<AutosaveResult>) {
  return render(
    <SettingsDialog defaultOpen sections={[{ key: 'conta', label: 'Perfil', group: 'conta' }]}>
      <Profile submit={submit} />
    </SettingsDialog>,
  )
}

describe('useAutosaveForm on phones', () => {
  beforeEach(() => setWidth(390))
  afterEach(() => setWidth(1024))

  it('saves only from the ✓, which lights up once something changed', async () => {
    const user = userEvent.setup()
    const submit = vi.fn((_: FormData): Promise<AutosaveResult> => Promise.resolve({ ok: true }))
    renderSettings(submit)
    await user.click(screen.getByRole('button', { name: 'Perfil' }))
    const check = screen.getByRole('button', { name: 'Salvar' })
    expect(check).toBeDisabled()

    await user.clear(screen.getByLabelText('Nome'))
    await user.type(screen.getByLabelText('Nome'), 'Bia')
    await user.click(screen.getByRole('button', { name: 'fora' }))
    await user.selectOptions(screen.getByLabelText('Tipo'), 'b')
    expect(submit).not.toHaveBeenCalled()
    expect(check).toBeEnabled()
    // Its fill survives the pill, which clears the one of its buttons.
    expect(check).toHaveClass('in-data-[slot=app-bar-actions]:bg-primary')
    expect(check).not.toHaveClass('in-data-[slot=app-bar-actions]:bg-transparent')

    await user.click(check)
    await waitFor(() => expect(submit).toHaveBeenCalledOnce())
    expect(submit.mock.calls[0]?.[0].get('name')).toBe('Bia')
    await waitFor(() => expect(check).toBeDisabled())
  })

  it('goes back to disabled when the edit is undone, and keeps an invalid draft', async () => {
    const user = userEvent.setup()
    const submit = vi.fn((_: FormData): Promise<AutosaveResult> => Promise.resolve({ ok: true }))
    renderSettings(submit)
    await user.click(screen.getByRole('button', { name: 'Perfil' }))
    const check = screen.getByRole('button', { name: 'Salvar' })
    const name = screen.getByLabelText('Nome')
    await user.type(name, 'x')
    expect(check).toBeEnabled()
    await user.type(name, '{Backspace}')
    expect(check).toBeDisabled()

    await user.clear(name)
    expect(check).toBeEnabled()
    await user.click(check)
    expect(submit).not.toHaveBeenCalled()
    expect(name).toHaveValue('')
  })

  it('ignores a select change whose section closed before it ran', async () => {
    const user = userEvent.setup()
    const submit = vi.fn((_: FormData): Promise<AutosaveResult> => Promise.resolve({ ok: true }))
    const { unmount } = renderSettings(submit)
    await user.click(screen.getByRole('button', { name: 'Perfil' }))
    screen.getByLabelText('Tipo').dispatchEvent(new Event('change', { bubbles: true }))
    unmount()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(submit).not.toHaveBeenCalled()
  })
})
