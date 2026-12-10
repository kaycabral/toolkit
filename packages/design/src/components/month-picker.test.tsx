import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { formatMonthLabel, MonthPicker } from './month-picker'

const today = () => new Date(2026, 2, 15)

describe('MonthPicker', () => {
  it('formats months as pt-BR writes them', () => {
    expect(formatMonthLabel('2026-03')).toBe('março de 2026')
    expect(formatMonthLabel('2026-13')).toBeNull()
    expect(formatMonthLabel(undefined)).toBeNull()
  })

  it('shows the month and picks another one', async () => {
    const onValueChange = vi.fn()
    render(
      <MonthPicker aria-label="Mês" value="2026-03" onValueChange={onValueChange} today={today} />,
    )
    const trigger = screen.getByRole('button', { name: 'Mês' })
    expect(trigger).toHaveTextContent('março de 2026')
    await userEvent.click(trigger)
    expect(screen.getByRole('button', { name: 'março de 2026' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Próximo ano' }))
    await userEvent.click(screen.getByRole('button', { name: 'janeiro de 2027' }))
    expect(onValueChange).toHaveBeenCalledWith('2027-01')
  })

  it('respects min and max, goes back a year and picks the current month', async () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <MonthPicker
        aria-label="Mês"
        name="month"
        min="2025-11"
        max="2026-03"
        onValueChange={onValueChange}
        today={today}
      />,
    )
    expect(screen.getByRole('button', { name: 'Mês' })).toHaveTextContent('Escolher mês')
    await userEvent.click(screen.getByRole('button', { name: 'Mês' }))
    expect(screen.getByRole('button', { name: 'abril de 2026' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Próximo ano' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Ano anterior' }))
    expect(screen.getByRole('button', { name: 'outubro de 2025' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Ano anterior' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Este mês' }))
    expect(onValueChange).toHaveBeenCalledWith('2026-03')
    await expectNoA11yViolations(container)
  })
})
