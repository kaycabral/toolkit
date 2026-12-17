import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { PasswordInput } from './password-input'

describe('PasswordInput', () => {
  it('hides the value until the eye is pressed, then hides it again', async () => {
    const user = userEvent.setup()
    render(<PasswordInput aria-label="Senha" name="password" defaultValue="segredo" />)
    const input = screen.getByLabelText('Senha')
    expect(input).toHaveAttribute('type', 'password')
    const toggle = screen.getByRole('button', { name: 'Mostrar senha' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await user.click(toggle)
    expect(input).toHaveAttribute('type', 'text')
    expect(input).toHaveValue('segredo')
    const hide = screen.getByRole('button', { name: 'Ocultar senha' })
    expect(hide).toHaveAttribute('aria-pressed', 'true')
    await user.click(hide)
    expect(input).toHaveAttribute('type', 'password')
  })

  it('keeps focus in the field when the toggle is clicked', async () => {
    const user = userEvent.setup()
    render(<PasswordInput aria-label="Senha" />)
    const input = screen.getByLabelText('Senha')
    await user.click(input)
    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }))
    expect(input).toHaveFocus()
  })

  it('submits the value with the form whether shown or hidden', async () => {
    const user = userEvent.setup()
    render(
      <form aria-label="Login">
        <PasswordInput aria-label="Senha" name="password" defaultValue="abc" />
      </form>,
    )
    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }))
    const form = screen.getByRole('form', { name: 'Login' })
    expect(form instanceof HTMLFormElement && new FormData(form).get('password')).toBe('abc')
  })

  it('has no a11y violations', async () => {
    const { container } = render(<PasswordInput aria-label="Senha" />)
    await expectNoA11yViolations(container)
  })
})
