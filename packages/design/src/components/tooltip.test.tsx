import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip'

function Tip() {
  return (
    <TooltipProvider>
      <Tooltip defaultOpen>
        <TooltipTrigger>Info</TooltipTrigger>
        <TooltipContent>Dica útil</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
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

describe('Tooltip', () => {
  beforeEach(() => stubHover(true))
  afterEach(() => vi.unstubAllGlobals())

  it('renders the content when open', () => {
    render(<Tip />)
    // Radix renders the tooltip text in both the visible content and an a11y
    // mirror; assert at least one is present.
    expect(screen.getAllByText('Dica útil').length).toBeGreaterThan(0)
  })

  it('has no accessibility violations while open', async () => {
    render(<Tip />)
    await expectNoA11yViolations(document.body)
  })

  it('draws on the tooltip token surface, arrow included', () => {
    render(<Tip />)
    const content = screen.getAllByText('Dica útil')[0]
    expect(content).toHaveClass('bg-tooltip', 'text-tooltip-foreground')
    expect(content).not.toHaveClass('bg-foreground')
  })

  it('never opens on a touch screen (no hover), even when told to', () => {
    stubHover(false)
    render(<Tip />)
    expect(screen.queryByText('Dica útil')).not.toBeInTheDocument()
  })
})
