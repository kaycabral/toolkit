import { act, render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { pendingLabelFor, useSubmitGuard } from '../hooks/use-submit-guard'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogTitle,
} from './alert-dialog'
import { Button } from './button'
import { CreateDialog } from './create-dialog'
import { Dialog, DialogContent } from './dialog'
import { SheetBar } from './sheet-bar'
import { RoutedEditorSheet } from './sheet-dialog'
import { SubmitButton } from './submit-button'

const setWidth = (value: number) =>
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value })

function deferred() {
  let resolve: () => void = () => undefined
  const promise = new Promise<void>((r) => {
    resolve = r
  })
  return { promise, resolve }
}

describe('Button pending', () => {
  it('disables, marks busy and shows the progress label next to a spinner', () => {
    render(
      <Button pending pendingLabel="Salvando…">
        Salvar
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Salvando…' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button).toHaveAttribute('data-pending')
    expect(button).toHaveTextContent('Salvar')
  })

  it('keeps the original name without a progress label', () => {
    render(<Button pending>Salvar</Button>)
    expect(screen.getByRole('button', { name: 'Salvar' })).toBeDisabled()
  })

  it('ignores clicks while pending', async () => {
    const onClick = vi.fn()
    render(
      <Button pending onClick={onClick}>
        Salvar
      </Button>,
    )
    await userEvent.setup().click(screen.getByRole('button'))
    expect(onClick).not.toHaveBeenCalled()
  })
})

describe('useSubmitGuard', () => {
  it('ignores runs while the first is in flight', async () => {
    const { result } = renderHook(() => useSubmitGuard())
    const d = deferred()
    const fn = vi.fn(() => d.promise)
    act(() => {
      result.current.run(fn)
    })
    expect(result.current.pending).toBe(true)
    act(() => {
      expect(result.current.run(fn)).toBe(false)
    })
    expect(fn).toHaveBeenCalledOnce()
    await act(async () => {
      d.resolve()
      await d.promise
    })
    expect(result.current.pending).toBe(false)
  })

  it('releases the guard when the run rejects', async () => {
    const { result } = renderHook(() => useSubmitGuard())
    const failing = Promise.reject(new Error('offline'))
    act(() => {
      result.current.run(() => failing)
    })
    await act(async () => {
      await failing.catch(() => undefined)
    })
    expect(result.current.pending).toBe(false)
  })

  it('blocks while external pending is on', () => {
    const { result } = renderHook(() => useSubmitGuard(true))
    const fn = vi.fn()
    expect(result.current.run(fn)).toBe(false)
    expect(fn).not.toHaveBeenCalled()
  })

  it('derives progress labels', () => {
    expect(pendingLabelFor('Criar')).toBe('Criando…')
    expect(pendingLabelFor('Enviar convite')).toBe('Enviando…')
    expect(pendingLabelFor('Ok')).toBe('Salvando…')
  })
})

describe('CreateDialog re-entry', () => {
  afterEach(() => setWidth(1024))

  for (const width of [1024, 390]) {
    it(`submits once while the request is in flight (${width}px)`, async () => {
      setWidth(width)
      const user = userEvent.setup()
      const d = deferred()
      const onSubmit = vi.fn(() => d.promise)
      render(
        <CreateDialog open onOpenChange={() => undefined} title="Novo cliente" onSubmit={onSubmit}>
          <input aria-label="Nome" name="name" />
        </CreateDialog>,
      )
      await user.type(screen.getByLabelText('Nome'), 'Ana{Enter}')
      const busy = screen.getByRole('button', { name: width < 768 ? 'Criar' : 'Criando…' })
      expect(busy).toBeDisabled()
      expect(busy).toHaveAttribute('aria-busy', 'true')
      expect(screen.getByRole('status')).toHaveTextContent('Criando…')
      expect(screen.getByLabelText('Nome')).toBeVisible()
      await user.type(screen.getByLabelText('Nome'), '{Enter}')
      await user.click(busy)
      expect(onSubmit).toHaveBeenCalledOnce()
      await act(async () => {
        d.resolve()
        await d.promise
      })
      expect(screen.getByRole('button', { name: 'Criar' })).toBeEnabled()
    })
  }
})

describe('sheet submit pending', () => {
  afterEach(() => setWidth(1024))

  it('SheetBar shows a busy ✓', () => {
    render(
      <Dialog open>
        <DialogContent showCloseButton={false}>
          <SheetBar title="Editar" submitLabel="Salvar" submitPending />
        </DialogContent>
      </Dialog>,
    )
    const check = screen.getByRole('button', { name: 'Salvar' })
    expect(check).toBeDisabled()
    expect(check).toHaveAttribute('aria-busy', 'true')
  })

  it('RoutedEditorSheet forwards pending to the ✓', () => {
    setWidth(390)
    render(
      <RoutedEditorSheet
        title="Novo plano"
        onClose={() => undefined}
        submit={{ label: 'Salvar', form: 'f', pending: true }}
      >
        <form id="f" />
      </RoutedEditorSheet>,
    )
    expect(screen.getByRole('button', { name: 'Salvar' })).toHaveAttribute('aria-busy', 'true')
  })
})

describe('AlertDialogAction pending', () => {
  it('stays open and ignores clicks while pending', async () => {
    const onClick = vi.fn()
    render(
      <AlertDialog open>
        <AlertDialogContent>
          <AlertDialogTitle>Excluir?</AlertDialogTitle>
          <AlertDialogAction pending pendingLabel="Excluindo…" onClick={onClick}>
            Excluir
          </AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>,
    )
    const action = screen.getByRole('button', { name: 'Excluindo…' })
    expect(action).toBeDisabled()
    await userEvent.setup().click(action)
    expect(onClick).not.toHaveBeenCalled()
  })
})

describe('SubmitButton', () => {
  it('takes outside pending and non-text content', () => {
    render(
      <form>
        <SubmitButton pending>
          <span>Salvar</span>
        </SubmitButton>
      </form>,
    )
    expect(screen.getByRole('button', { name: 'Salvando…' })).toBeDisabled()
  })

  it('turns pending while the form action runs', async () => {
    const d = deferred()
    const action = vi.fn(() => d.promise)
    render(
      <form action={action}>
        <SubmitButton>Salvar</SubmitButton>
      </form>,
    )
    await userEvent.setup().click(screen.getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByRole('button', { name: 'Salvando…' })).toBeDisabled()
    await act(async () => {
      d.resolve()
      await d.promise
    })
    expect(action).toHaveBeenCalledOnce()
  })
})
