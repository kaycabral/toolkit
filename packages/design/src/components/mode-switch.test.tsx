import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Code, MessageCircle } from 'lucide-react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ModeSwitch } from './mode-switch'
import { TooltipProvider } from './tooltip'

const options = [
  { value: 'chat', label: 'Chat', icon: MessageCircle },
  { value: 'code', label: 'Code', icon: Code },
]

function renderSwitch(onValueChange = vi.fn()) {
  const view = render(
    <TooltipProvider>
      <ModeSwitch value="chat" onValueChange={onValueChange} options={options} aria-label="Modo" />
    </TooltipProvider>,
  )
  return { view, onValueChange }
}

/** jsdom has no pointer: answer `(hover: hover)` as a mouse (or a touch screen) would. */
function stubHover(canHover: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(hover: hover)' ? canHover : false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }))
}

describe('ModeSwitch', () => {
  beforeEach(() => stubHover(true))
  afterEach(() => vi.unstubAllGlobals())

  it('renders icon-only segments named by their labels, the value pressed', () => {
    renderSwitch()
    expect(screen.getByRole('radiogroup', { name: 'Modo' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Chat' })).toHaveAttribute('data-state', 'on')
    expect(screen.getByRole('radio', { name: 'Code' })).toHaveAttribute('data-state', 'off')
    expect(screen.queryByText('Chat')).not.toBeInTheDocument()
  })

  it('reports the picked mode and never clears the selection', async () => {
    const user = userEvent.setup()
    const { onValueChange } = renderSwitch()
    await user.click(screen.getByRole('radio', { name: 'Code' }))
    expect(onValueChange).toHaveBeenCalledWith('code')
    await user.click(screen.getByRole('radio', { name: 'Chat' }))
    expect(onValueChange).toHaveBeenCalledTimes(1)
  })

  it('names the segment in a tooltip', async () => {
    const user = userEvent.setup()
    renderSwitch()
    await user.hover(screen.getByRole('radio', { name: 'Code' }))
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Code')
  })

  it('has no a11y violations', async () => {
    renderSwitch()
    await expectNoA11yViolations(document.body)
  })

  it('matches the Claude toggle: 30px track, 34px segments, hairline on the active one', () => {
    renderSwitch()
    expect(screen.getByRole('radiogroup', { name: 'Modo' })).toHaveClass('h-[30px]', 'rounded-lg')
    expect(screen.getByRole('radio', { name: 'Chat' })).toHaveClass(
      'w-[34px]',
      'rounded-md',
      'data-[state=on]:border-border',
      '[&_svg]:size-4',
    )
  })
})
