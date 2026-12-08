import { render, screen } from '@testing-library/react'
import { act } from 'react'
import { toast } from 'sonner'
import { describe, expect, it } from 'vitest'

import { TOASTER_MOBILE_OFFSET, Toaster } from './sonner'

// Toaster is a thin wrapper over sonner (external lib) — it only injects theme,
// icons and CSS vars; the toast behaviour itself is sonner's and is exercised by
// app-level flows. The unit-level contract here is just that the wrapper mounts
// without throwing (it reads next-themes + window.matchMedia, which is the part
// that has broken before). sonner renders toasts lazily, so there's no stable
// synchronous DOM to assert beyond a clean mount.
describe('Toaster', () => {
  it('mounts without throwing', () => {
    expect(() => render(<Toaster />)).not.toThrow()
  })
  it('offsets toasts by the safe area on mobile', () => {
    for (const side of Object.values(TOASTER_MOBILE_OFFSET)) {
      expect(side).toMatch(/^calc\(env\(safe-area-inset-(top|right|bottom|left)\) \+ 16px\)$/)
    }
  })
  it('keeps toasts clickable while a modal disables pointer events on the body', async () => {
    document.body.style.pointerEvents = 'none'
    render(<Toaster />)
    await act(async () => {
      toast('Nova versão', { action: { label: 'Atualizar', onClick: () => {} } })
    })
    const item = (await screen.findByText('Nova versão')).closest('[data-sonner-toast]')
    expect(item?.className).toContain('pointer-events-auto')
    document.body.style.pointerEvents = ''
  })
})
