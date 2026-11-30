import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { isDirtyField, useAutosaveForm, type AutosaveResult } from './use-autosave-form'

const toastSuccess = vi.fn<(message: string) => void>()
vi.mock('sonner', () => ({ toast: { success: (m: string) => toastSuccess(m) } }))

afterEach(() => vi.clearAllMocks())

function Form({
  submit,
  onSaved,
}: {
  submit: (data: FormData) => Promise<AutosaveResult>
  onSaved?: () => void
}) {
  const { formProps, error, saveSoon } = useAutosaveForm({
    submit,
    successMessage: 'Salvo.',
    onSaved,
  })
  return (
    <form {...formProps}>
      <label htmlFor="name">Nome</label>
      <input id="name" name="name" defaultValue="Ana" required />
      <label htmlFor="kind">Tipo</label>
      <select id="kind" name="kind" defaultValue="a" onChange={saveSoon}>
        <option value="a">A</option>
        <option value="b">B</option>
      </select>
      <label htmlFor="note">Nota</label>
      <textarea id="note" name="note" defaultValue="oi" />
      <button type="button">fora</button>
      {error ? <p role="alert">{error}</p> : null}
    </form>
  )
}

const saved = (): Promise<AutosaveResult> => Promise.resolve({ ok: true })

describe('useAutosaveForm', () => {
  it('saves a changed field on blur, confirms and calls onSaved', async () => {
    const submit = vi.fn<(data: FormData) => Promise<AutosaveResult>>(saved)
    const onSaved = vi.fn()
    render(<Form submit={submit} onSaved={onSaved} />)
    const name = screen.getByLabelText('Nome')
    await userEvent.clear(name)
    await userEvent.type(name, 'Bia')
    await userEvent.click(screen.getByRole('button', { name: 'fora' }))
    await waitFor(() => expect(submit).toHaveBeenCalledOnce())
    expect(submit.mock.calls[0]?.[0].get('name')).toBe('Bia')
    await waitFor(() => expect(toastSuccess).toHaveBeenCalledWith('Salvo.'))
    expect(onSaved).toHaveBeenCalledOnce()
  })

  it('saves on Enter, not when nothing changed, and goes back on an invalid form', async () => {
    const submit = vi.fn(saved)
    render(<Form submit={submit} />)
    const name = screen.getByLabelText<HTMLInputElement>('Nome')
    await userEvent.click(name)
    await userEvent.click(screen.getByRole('button', { name: 'fora' }))
    expect(submit).not.toHaveBeenCalled()

    await userEvent.clear(name)
    await userEvent.click(screen.getByRole('button', { name: 'fora' }))
    expect(submit).not.toHaveBeenCalled()
    expect(name.value).toBe('Ana')

    await userEvent.clear(name)
    await userEvent.type(name, 'Cris{Enter}')
    await waitFor(() => expect(submit).toHaveBeenCalledOnce())
  })

  it('undoes the edit on Escape', async () => {
    const submit = vi.fn(saved)
    render(<Form submit={submit} />)
    const name = screen.getByLabelText<HTMLInputElement>('Nome')
    await userEvent.clear(name)
    await userEvent.type(name, 'Xx{Escape}')
    expect(name.value).toBe('Ana')
    const note = screen.getByLabelText<HTMLTextAreaElement>('Nota')
    await userEvent.type(note, '!{Escape}')
    expect(note.value).toBe('oi')
  })

  it('saves a select on change and shows the error of a failed save', async () => {
    const submit = vi.fn((): Promise<AutosaveResult> =>
      Promise.resolve({ ok: false, error: 'Falhou.' }),
    )
    render(<Form submit={submit} />)
    await userEvent.selectOptions(screen.getByLabelText('Tipo'), 'b')
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    await waitFor(() => expect(submit).toHaveBeenCalledOnce())
    expect(await screen.findByRole('alert')).toHaveTextContent('Falhou.')
    expect(toastSuccess).not.toHaveBeenCalled()
  })

  it('saves on an explicit submit', async () => {
    const submit = vi.fn(saved)
    const { container } = render(<Form submit={submit} />)
    const name = screen.getByLabelText<HTMLInputElement>('Nome')
    fireEvent.change(name, { target: { value: 'Dani' } })
    fireEvent.submit(name.form ?? container)
    await waitFor(() => expect(submit).toHaveBeenCalledOnce())
  })

  it('tells a text field holding an unsaved edit', () => {
    render(
      <>
        <textarea aria-label="Texto" defaultValue="a" />
        <button type="button">botão</button>
      </>,
    )
    const text = screen.getByLabelText<HTMLTextAreaElement>('Texto')
    expect(isDirtyField(text)).toBe(false)
    fireEvent.change(text, { target: { value: 'b' } })
    expect(isDirtyField(text)).toBe(true)
    expect(isDirtyField(screen.getByRole('button'))).toBe(false)
    expect(isDirtyField(null)).toBe(false)
  })

  it('does nothing before its form is mounted', async () => {
    const submit = vi.fn(saved)
    function Detached() {
      const { saveSoon } = useAutosaveForm({ submit, successMessage: 'Salvo.' })
      return (
        <button type="button" onClick={saveSoon}>
          salvar
        </button>
      )
    }
    render(<Detached />)
    await userEvent.click(screen.getByRole('button', { name: 'salvar' }))
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    expect(submit).not.toHaveBeenCalled()
  })
})
