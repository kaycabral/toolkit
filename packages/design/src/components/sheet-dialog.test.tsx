import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Dialog } from './dialog'
import { RoutedEditorSheet, SheetDialogContent } from './sheet-dialog'

const setWidth = (value: number) =>
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value })

describe('SheetDialogContent', () => {
  afterEach(() => setWidth(1024))

  it('is a regular dialog with title and description on larger screens', () => {
    render(
      <Dialog open>
        <SheetDialogContent title="Convidar" description="Gera um link">
          <p>corpo</p>
        </SheetDialogContent>
      </Dialog>,
    )
    expect(screen.getByRole('dialog', { name: 'Convidar' })).toBeInTheDocument()
    expect(screen.getByText('Gera um link')).toBeInTheDocument()
  })

  it('is a sheet with the bar and a ✓ submitting the form inside on phones', async () => {
    setWidth(390)
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
    render(
      <Dialog open>
        <SheetDialogContent title="Agendamento" submit={{ label: 'Salvar' }}>
          <form id="appt" onSubmit={onSubmit}>
            <input name="x" defaultValue="1" aria-label="x" />
          </form>
        </SheetDialogContent>
      </Dialog>,
    )
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Salvar' }))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits the form named by `submit.form` from the ✓', async () => {
    setWidth(390)
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
    render(
      <Dialog open>
        <SheetDialogContent title="Agendamento" submit={{ label: 'Salvar', form: 'appt' }}>
          <form id="appt" onSubmit={onSubmit} />
        </SheetDialogContent>
      </Dialog>,
    )
    await userEvent.setup().click(screen.getByRole('button', { name: 'Salvar' }))
    expect(onSubmit).toHaveBeenCalledOnce()
  })
})

describe('RoutedEditorSheet', () => {
  afterEach(() => setWidth(1024))

  it('renders the page as is on larger screens', () => {
    render(
      <RoutedEditorSheet title="Novo plano" onClose={vi.fn()}>
        <p>editor</p>
      </RoutedEditorSheet>,
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('editor')).toBeInTheDocument()
  })

  it('opens as a sheet on phones, closing through onClose', async () => {
    setWidth(390)
    const onClose = vi.fn()
    render(
      <RoutedEditorSheet
        title="Novo plano"
        onClose={onClose}
        submit={{ label: 'Salvar', form: 'f' }}
      >
        <form id="f" />
      </RoutedEditorSheet>,
    )
    expect(screen.getByRole('dialog', { name: 'Novo plano' })).toBeInTheDocument()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Fechar' }))
    expect(onClose).toHaveBeenCalled()
  })

  it('closes on Escape through onClose', async () => {
    setWidth(390)
    const onClose = vi.fn()
    render(
      <RoutedEditorSheet title="Novo plano" onClose={onClose}>
        <p>editor</p>
      </RoutedEditorSheet>,
    )
    await userEvent.setup().keyboard('{Escape}')
    expect(onClose).toHaveBeenCalled()
  })
})
