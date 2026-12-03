import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { CreateDialog, SHEET_DIALOG_CLASS, SheetBar } from './create-dialog'
import { Dialog, DialogContent } from './dialog'
import { Field, FieldLabel } from './field'
import { Input } from './input'

const setWidth = (value: number) =>
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value })

function Harness({
  onSubmit = vi.fn(),
  pending = false,
  description = 'Dê um nome',
}: {
  onSubmit?: () => void
  pending?: boolean
  description?: string
}) {
  const [open, setOpen] = React.useState(true)
  const [name, setName] = React.useState('')
  return (
    <CreateDialog
      open={open}
      onOpenChange={setOpen}
      title="Criar projeto"
      description={description || undefined}
      canSubmit={name.trim() !== ''}
      pending={pending}
      onSubmit={onSubmit}
    >
      <Field>
        <FieldLabel htmlFor="nome">No que você está trabalhando?</FieldLabel>
        <Input id="nome" value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
    </CreateDialog>
  )
}

describe('CreateDialog on phones', () => {
  afterEach(() => setWidth(1024))

  it('lights the ✓ once the form is complete and submits from it', async () => {
    setWidth(390)
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Harness onSubmit={onSubmit} />)
    const check = screen.getByRole('button', { name: 'Criar' })
    expect(check).toBeDisabled()
    await user.type(screen.getByLabelText('No que você está trabalhando?'), 'Fluxi')
    expect(check).toBeEnabled()
    await user.click(check)
    expect(onSubmit).toHaveBeenCalledOnce()
  })

  it('closes from the ✕', async () => {
    setWidth(390)
    const user = userEvent.setup()
    render(<Harness description="" />)
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('has no accessibility violations', async () => {
    setWidth(390)
    render(<Harness />)
    await expectNoA11yViolations(document.body)
  })
})

describe('CreateDialog on larger screens', () => {
  it('uses a footer with Cancelar and the submit, and sends on Enter', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Harness onSubmit={onSubmit} />)
    expect(screen.getByText('Dê um nome')).toBeInTheDocument()
    await user.type(screen.getByLabelText('No que você está trabalhando?'), 'Fluxi{Enter}')
    expect(onSubmit).toHaveBeenCalledOnce()
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('ignores Enter while the form is incomplete', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<Harness onSubmit={onSubmit} description="" />)
    await user.type(screen.getByLabelText('No que você está trabalhando?'), '{Enter}')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('keeps the submit disabled while sending', () => {
    render(<Harness pending />)
    const submit = screen.getByRole('button', { name: 'Criando…' })
    expect(submit).toBeDisabled()
    expect(submit).toHaveAttribute('aria-busy', 'true')
  })
})

describe('SheetBar alone', () => {
  it('closes through onClose and shows extra actions before the ✓', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(
      <Dialog open>
        <DialogContent className={SHEET_DIALOG_CLASS} showCloseButton={false}>
          <form aria-label="Editor">
            <SheetBar
              title="Editar"
              onClose={onClose}
              closeLabel="Fechar"
              submitLabel="Salvar"
              actions={<button type="button">Duplicar</button>}
            />
          </form>
        </DialogContent>
      </Dialog>,
    )
    await user.click(screen.getByRole('button', { name: 'Fechar' }))
    expect(onClose).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: 'Duplicar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Salvar' })).toBeEnabled()
  })

  it('has no ✓ without a submit label', () => {
    render(
      <Dialog open>
        <DialogContent showCloseButton={false}>
          <SheetBar title="Ver" />
        </DialogContent>
      </Dialog>,
    )
    expect(screen.queryByRole('button', { name: /Salvar|Criar/ })).not.toBeInTheDocument()
  })
})
