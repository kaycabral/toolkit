import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { beforeEach, describe, expect, it } from 'vitest'

import { ThemeProvider } from './theme-provider'
import { ThemeToggle } from './theme-toggle'

function renderToggle(ui: React.ReactElement, defaultTheme = 'light') {
  return render(
    <ThemeProvider attribute="class" defaultTheme={defaultTheme} enableSystem={false}>
      {ui}
    </ThemeProvider>,
  )
}

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.className = ''
  })

  it('icon variant toggles between light and dark with pt-BR labels', async () => {
    renderToggle(<ThemeToggle />)
    const button = screen.getByRole('button', { name: 'Mudar para o tema escuro' })
    await userEvent.click(button)
    expect(document.documentElement).toHaveClass('dark')
    expect(screen.getByRole('button', { name: 'Mudar para o tema claro' })).toBeInTheDocument()
  })

  it('text variant shows the overridable labels', async () => {
    renderToggle(
      <ThemeToggle
        variant="text"
        labels={{ light: 'light', dark: 'dark', switchToDark: 'Switch to dark theme' }}
      />,
    )
    const button = screen.getByRole('button', { name: 'Switch to dark theme' })
    expect(button).toHaveTextContent('dark ☾')
    await userEvent.click(button)
    expect(button).toHaveTextContent('light ☀')
  })

  it('renders a neutral placeholder on the server', () => {
    const view = renderToString(
      <ThemeProvider attribute="class">
        <ThemeToggle variant="text" />
      </ThemeProvider>,
    )
    expect(view).toContain('— — —')
  })
})
