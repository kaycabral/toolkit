import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { CreateDialog, SHEET_DIALOG_CLASS } from './create-dialog'
import { Dialog, DialogContent } from './dialog'
import { Field, FieldLabel } from './field'
import { Input } from './input'
import { SheetBar } from './sheet-bar'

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

  it('moves by its rise alone: no transition from the desktop box', () => {
    setWidth(390)
    render(<Harness />)
    expect(screen.getByRole('dialog')).toHaveClass(
      'transition-none',
      'data-open:slide-in-from-bottom',
      'translate-x-0',
    )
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
    // With extra icons the title takes the room between them (no overlap).
    expect(screen.getByRole('heading', { name: 'Editar' })).toHaveClass('flex-1')
    expect(screen.getByRole('heading', { name: 'Editar' })).not.toHaveClass('absolute')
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

function StepsHarness({
  onSubmit = vi.fn(),
  dirty = false,
  custom = false,
}: {
  onSubmit?: () => void
  dirty?: boolean
  custom?: boolean
}) {
  const [open, setOpen] = React.useState(true)
  const [active, setActive] = React.useState(0)
  const [name, setName] = React.useState('')
  return (
    <CreateDialog
      open={open}
      onOpenChange={setOpen}
      title="Nova unidade"
      submitLabel="Criar unidade"
      onSubmit={onSubmit}
      dirty={dirty}
      discard={custom ? { title: 'Descartar unidade?', confirmLabel: 'Jogar fora' } : undefined}
      steps={{
        labels: ['Identidade', 'Revisão'],
        active,
        onActiveChange: setActive,
        canAdvance: name.trim() !== '',
        ...(custom ? { nextLabel: 'Avançar', backLabel: 'Anterior' } : {}),
      }}
    >
      <div hidden={active !== 0}>
        <Field>
          <FieldLabel htmlFor="nome">Nome</FieldLabel>
          <Input
            id="nome"
            name="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
      </div>
      <div hidden={active !== 1}>Confira os dados</div>
    </CreateDialog>
  )
}

describe('CreateDialog with steps', () => {
  afterEach(() => setWidth(1024))

  it('moves with Continuar, Enter and Voltar, and submits only on the last step', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<StepsHarness onSubmit={onSubmit} />)
    expect(screen.getByText('Passo 1 de 2')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Voltar' })).not.toBeInTheDocument()
    await user.type(screen.getByLabelText('Nome'), 'Centro{Enter}')
    expect(screen.getByText('Passo 2 de 2')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Voltar' }))
    expect(screen.getByText('Passo 1 de 2')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.click(screen.getByRole('button', { name: 'Criar unidade' }))
    expect(onSubmit).toHaveBeenCalledOnce()
  })

  it('on phones shows ← after the first step and a → until the last', async () => {
    setWidth(390)
    const user = userEvent.setup()
    render(<StepsHarness />)
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument()
    await user.type(screen.getByLabelText('Nome'), 'Centro')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Criar unidade' })).toBeEnabled()
    await user.click(screen.getByRole('button', { name: 'Voltar' }))
    expect(screen.getByText('Passo 1 de 2')).toBeInTheDocument()
  })

  it('has no accessibility violations', async () => {
    render(<StepsHarness />)
    await expectNoA11yViolations(document.body)
  })
})

describe('CreateDialog discard guard', () => {
  it('asks before closing a dirty form and stays open on Continuar editando', async () => {
    const user = userEvent.setup()
    render(<StepsHarness dirty />)
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.getByRole('alertdialog')).toHaveTextContent('Descartar alterações?')
    await user.click(screen.getByRole('button', { name: 'Continuar editando' }))
    expect(screen.getByRole('dialog', { name: 'Nova unidade' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    await user.click(screen.getByRole('button', { name: 'Descartar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes right away when nothing was typed', async () => {
    const user = userEvent.setup()
    render(<StepsHarness />)
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('CreateDialog steps — details', () => {
  it('stays on an incomplete step on Enter and goes back through a done step', async () => {
    const user = userEvent.setup()
    render(<StepsHarness />)
    await user.type(screen.getByLabelText('Nome'), '{Enter}')
    expect(screen.getByText('Passo 1 de 2')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Nome'), 'Centro{Enter}')
    await user.click(screen.getByRole('button', { name: /Identidade/ }))
    expect(screen.getByText('Passo 1 de 2')).toBeInTheDocument()
  })

  it('takes custom step labels and discard copy', async () => {
    const user = userEvent.setup()
    render(<StepsHarness dirty custom />)
    await user.type(screen.getByLabelText('Nome'), 'Centro')
    await user.click(screen.getByRole('button', { name: 'Avançar' }))
    await user.click(screen.getByRole('button', { name: 'Anterior' }))
    await user.keyboard('{Escape}')
    expect(screen.getByRole('alertdialog')).toHaveTextContent('Descartar unidade?')
    await user.click(screen.getByRole('button', { name: 'Jogar fora' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('CreateDialog destructive action', () => {
  afterEach(() => setWidth(1024))

  function EditHarness({ onDelete }: { onDelete: () => void }) {
    return (
      <CreateDialog
        open
        onOpenChange={() => {}}
        title="Editar objetivo"
        submitLabel="Salvar"
        onSubmit={vi.fn()}
        destructiveAction={{ label: 'Excluir', onSelect: onDelete }}
      >
        <Input aria-label="Nome" />
      </CreateDialog>
    )
  }

  it('sits in the footer on larger screens and does not submit', async () => {
    setWidth(1024)
    const user = userEvent.setup()
    const onDelete = vi.fn()
    render(<EditHarness onDelete={onDelete} />)
    const button = screen.getByRole('button', { name: 'Excluir' })
    // A text button (the footer's), not the phone icon.
    expect(button).toHaveTextContent('Excluir')
    await user.click(button)
    expect(onDelete).toHaveBeenCalledOnce()
  })

  it('is a row of its own after the form on phones', async () => {
    setWidth(390)
    const user = userEvent.setup()
    const onDelete = vi.fn()
    render(<EditHarness onDelete={onDelete} />)
    const button = screen.getByRole('button', { name: 'Excluir' })
    // Inside the form, not in the bar, and never its submit.
    expect(button).toHaveProperty('form', expect.any(HTMLFormElement))
    expect(button).toHaveAttribute('type', 'button')
    await user.click(button)
    expect(onDelete).toHaveBeenCalledOnce()
  })
})

describe('CreateDialog reading', () => {
  afterEach(() => setWidth(1024))

  function ReadHarness({ onClose, onSubmit }: { onClose: () => void; onSubmit: () => void }) {
    const [editing, setEditing] = React.useState(false)
    const [name, setName] = React.useState('Mercado')
    return (
      <CreateDialog
        open
        onOpenChange={onClose}
        title={editing ? 'Editar' : 'Transação'}
        submitLabel="Salvar"
        dirty={name !== 'Mercado'}
        onSubmit={onSubmit}
        reading={editing ? undefined : { onEdit: () => setEditing(true) }}
        onCancel={() => {
          setName('Mercado')
          setEditing(false)
        }}
      >
        <Input aria-label="Nome" value={name} onChange={(e) => setName(e.target.value)} />
      </CreateDialog>
    )
  }

  it.each([390, 1024])('swaps Editar for the submit and comes back on cancel (%i)', async (w) => {
    setWidth(w)
    const user = userEvent.setup()
    const onClose = vi.fn()
    const onSubmit = vi.fn()
    render(<ReadHarness onClose={onClose} onSubmit={onSubmit} />)
    expect(screen.queryByRole('button', { name: 'Salvar' })).toBeNull()
    await user.type(screen.getByLabelText('Nome'), '{Enter}')
    expect(onSubmit).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Editar' }))
    expect(screen.getByRole('button', { name: 'Salvar' })).toBeEnabled()
    // The click that starts the edit never sends it.
    expect(onSubmit).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onClose).not.toHaveBeenCalled()

    // Something typed: asks first, then back to reading.
    await user.click(screen.getByRole('button', { name: 'Editar' }))
    await user.type(screen.getByLabelText('Nome'), ' novo')
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    await user.click(await screen.findByRole('button', { name: 'Descartar' }))
    expect(onClose).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Nome')).toHaveValue('Mercado')

    await user.click(screen.getByRole('button', { name: 'Fechar' }))
    expect(onClose).toHaveBeenCalled()
  })

  it.each([390, 1024])('takes its own labels, and closes without an onCancel (%i)', async (w) => {
    setWidth(w)
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const props = { open: true, onOpenChange, title: 'Conta', onSubmit: vi.fn() }
    const reading = { onEdit: vi.fn(), editLabel: 'Alterar', closeLabel: 'Voltar' }
    const { rerender } = render(
      <CreateDialog {...props} reading={reading}>
        <Input aria-label="Nome" />
      </CreateDialog>,
    )
    await user.click(screen.getByRole('button', { name: 'Alterar' }))
    expect(reading.onEdit).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: 'Voltar' })).toBeInTheDocument()

    rerender(
      <CreateDialog {...props}>
        <Input aria-label="Nome" />
      </CreateDialog>,
    )
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('goes on editing when what was typed is kept', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()
    render(
      <CreateDialog
        open
        onOpenChange={vi.fn()}
        title="Conta"
        onSubmit={vi.fn()}
        dirty
        onCancel={onCancel}
      >
        <Input aria-label="Nome" />
      </CreateDialog>,
    )
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    await user.click(await screen.findByRole('button', { name: 'Continuar editando' }))
    expect(onCancel).not.toHaveBeenCalled()
  })
})
