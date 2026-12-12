import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { act, render, screen } from '@testing-library/react'
import { useTheme } from 'next-themes'
import { describe, expect, it } from 'vitest'

import { currentThemeColors, ThemeProvider } from './theme-provider'

function CurrentTheme() {
  const { theme } = useTheme()
  return <p>theme: {theme}</p>
}

describe('ThemeProvider', () => {
  it('renders children and forwards props to next-themes', () => {
    render(
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        <CurrentTheme />
      </ThemeProvider>,
    )
    expect(screen.getByText('theme: dark')).toBeInTheDocument()
  })

  it('points the status bar color at the theme picked in the app', () => {
    document.head.innerHTML =
      '<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff">' +
      '<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0a0a0a">'
    let setTheme: (t: string) => void = () => undefined
    function Picker() {
      setTheme = useTheme().setTheme
      return null
    }
    render(
      <ThemeProvider defaultTheme="light" enableSystem={false}>
        <Picker />
      </ThemeProvider>,
    )
    const colors = currentThemeColors
    expect(colors()).toEqual(['#ffffff', '#ffffff'])
    act(() => setTheme('dark'))
    expect(colors()).toEqual(['#0a0a0a', '#0a0a0a'])
    act(() => setTheme('light'))
    expect(colors()).toEqual(['#ffffff', '#ffffff'])
    document.head.innerHTML = ''
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <ThemeProvider attribute="class">
        <p>content</p>
      </ThemeProvider>,
    )
    await expectNoA11yViolations(container)
  })
})
