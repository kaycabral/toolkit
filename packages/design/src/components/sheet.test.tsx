import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './sheet'

function Drawer({
  side,
  closeLabel,
}: {
  side?: 'top' | 'right' | 'bottom' | 'left'
  closeLabel?: string
}) {
  return (
    <Sheet defaultOpen>
      <SheetTrigger>Abrir</SheetTrigger>
      <SheetContent side={side} closeLabel={closeLabel}>
        <SheetHeader>
          <SheetTitle>Filtros</SheetTitle>
          <SheetDescription>Refine a listagem.</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose>Aplicar</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

describe('Sheet', () => {
  it('labels the close button with closeLabel (default "Close")', () => {
    const { unmount } = render(<Drawer />)
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument()
    unmount()
    render(<Drawer closeLabel="Fechar menu" />)
    expect(screen.getByRole('button', { name: 'Fechar menu' })).toBeInTheDocument()
  })

  it('renders the content when open', () => {
    render(<Drawer />)
    expect(screen.getByText('Filtros')).toBeInTheDocument()
    expect(screen.getByText('Refine a listagem.')).toBeInTheDocument()
  })

  it('reflects the side on data-side', () => {
    render(<Drawer side="left" />)
    const content = screen.getByRole('dialog', { name: 'Filtros' })
    expect(content).toHaveAttribute('data-slot', 'sheet-content')
    expect(content).toHaveAttribute('data-side', 'left')
  })

  it('has no accessibility violations while open', async () => {
    render(<Drawer />)
    await expectNoA11yViolations(document.body)
  })
})
