import { renderHook, waitFor } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it } from 'vitest'

import { useThemeRepaintKey } from './use-theme-repaint-key'

function Probe() {
  return <span>{useThemeRepaintKey()}</span>
}

afterEach(() => {
  const root = document.documentElement
  root.className = ''
  root.removeAttribute('data-theme')
  root.style.colorScheme = ''
})

describe('useThemeRepaintKey', () => {
  it('follows the theme applied to <html>, after it lands', async () => {
    const { result } = renderHook(() => useThemeRepaintKey())
    expect(result.current).toBe('light')
    document.documentElement.classList.add('dark')
    await waitFor(() => expect(result.current).toBe('dark'))
    document.documentElement.classList.remove('dark')
    document.documentElement.style.colorScheme = 'dim'
    await waitFor(() => expect(result.current).toBe('dim'))
    document.documentElement.setAttribute('data-theme', 'sepia')
    await waitFor(() => expect(result.current).toBe('sepia'))
  })

  it('renders a neutral key on the server', () => {
    expect(renderToString(<Probe />)).toContain('system')
  })
})
