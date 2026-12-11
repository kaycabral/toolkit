import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { DrawerAccountButton } from './app-shell-account'
import { SidebarProvider } from './sidebar'

describe('DrawerAccountButton', () => {
  it('shows both lines without a chevron and opens the account', async () => {
    const onOpen = vi.fn()
    const { container } = render(
      <SidebarProvider>
        <DrawerAccountButton
          avatar={<span aria-hidden>KC</span>}
          name="Barbearia Central"
          secondary="Unidade Centro"
          onOpen={onOpen}
        />
      </SidebarProvider>,
    )
    const button = screen.getByRole('button', { name: /Barbearia Central/ })
    expect(button).toHaveTextContent('Unidade Centro')
    expect(button.innerHTML).not.toMatch(/lucide-chevron-right/)
    await userEvent.click(button)
    expect(onOpen).toHaveBeenCalledOnce()
    await expectNoA11yViolations(container)
  })

  it('adds the chevron on request', () => {
    render(
      <SidebarProvider>
        <DrawerAccountButton avatar={null} name="Ana" chevron onOpen={() => {}} />
      </SidebarProvider>,
    )
    expect(screen.getByRole('button', { name: 'Ana' }).innerHTML).toMatch(/lucide-chevron-right/)
  })
})
