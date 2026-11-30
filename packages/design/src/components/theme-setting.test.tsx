import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it } from 'vitest'

import { AccountSettings } from './account-settings'
import { SettingsItem } from './settings-dialog'
import { ThemeProvider } from './theme-provider'
import { ThemeSetting } from './theme-setting'

afterEach(() => {
  window.localStorage.clear()
  document.documentElement.className = ''
})

describe('ThemeSetting', () => {
  it('starts on the system theme and stores the choice', async () => {
    render(
      <ThemeProvider>
        <ThemeSetting />
      </ThemeProvider>,
    )
    const group = screen.getByRole('radiogroup', { name: 'Tema' })
    const radios = within(group).getAllByRole('radio')
    expect(radios.map((r) => r.getAttribute('aria-label'))).toEqual(['Sistema', 'Claro', 'Escuro'])
    expect(within(group).getByRole('radio', { name: 'Sistema' })).toHaveAttribute(
      'aria-checked',
      'true',
    )

    await userEvent.click(within(group).getByRole('radio', { name: 'Escuro' }))
    expect(within(group).getByRole('radio', { name: 'Escuro' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    expect(window.localStorage.getItem('theme')).toBe('dark')
  })

  it('selects nothing before hydration (server render)', () => {
    const view = renderToString(
      <ThemeProvider>
        <ThemeSetting />
      </ThemeProvider>,
    )
    expect(view).toContain('aria-label="Tema"')
    expect(view).not.toContain('aria-checked="true"')
  })

  it('falls back to the system theme without a stored one', () => {
    render(<ThemeSetting />)
    expect(screen.getByRole('radio', { name: 'Sistema' })).toHaveAttribute('aria-checked', 'true')
  })

  it('takes custom labels and has no a11y violations', async () => {
    render(
      <ThemeProvider>
        <ThemeSetting labels={{ group: 'Theme', system: 'System' }} />
      </ThemeProvider>,
    )
    expect(screen.getByRole('radio', { name: 'System' })).toBeInTheDocument()
    expect(screen.getByRole('radiogroup', { name: 'Theme' })).toBeInTheDocument()
    await expectNoA11yViolations(document.body)
  })
})

describe('AccountSettings', () => {
  it('shows the profile and the app groups', () => {
    render(
      <AccountSettings account={{ name: 'Ana Souza', email: 'ana@example.com', avatarUrl: null }}>
        <p>extra</p>
      </AccountSettings>,
    )
    expect(screen.getByRole('heading', { name: 'Perfil' })).toBeInTheDocument()
    expect(screen.getByText('Ana Souza')).toBeInTheDocument()
    expect(screen.getByText('ana@example.com')).toBeInTheDocument()
    expect(screen.getByText('AS')).toBeInTheDocument()
    expect(screen.getByText('extra')).toBeInTheDocument()
  })

  it('shows the photo, described by the name or else the e-mail', () => {
    const { rerender } = render(
      <AccountSettings
        account={{ name: null, email: 'ana@example.com', avatarUrl: 'https://example.com/a.png' }}
      />,
    )
    expect(screen.getByText('AN')).toBeInTheDocument()
    rerender(
      <AccountSettings
        account={{ name: null, email: null, avatarUrl: 'https://example.com/a.png' }}
      />,
    )
    expect(screen.getByText('Foto de perfil')).toBeInTheDocument()
  })

  it('takes the app profile rows into the Perfil group instead of the read-only name', () => {
    render(
      <AccountSettings
        account={{ name: 'Ana Souza', email: 'ana@example.com', avatarUrl: null }}
        profileRows={<SettingsItem label="Celular" />}
      />,
    )
    expect(screen.getByText('Celular')).toBeInTheDocument()
    expect(screen.queryByText('Nome')).not.toBeInTheDocument()
    expect(screen.getByText('ana@example.com')).toBeInTheDocument()
  })

  it('skips the rows it has no data for', () => {
    render(<AccountSettings account={{ name: null, email: null, avatarUrl: null }} />)
    expect(screen.queryByText('Nome')).not.toBeInTheDocument()
    expect(screen.queryByText('E-mail')).not.toBeInTheDocument()
  })
})
