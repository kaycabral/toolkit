import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { Banner, BannerDescription, BannerTitle } from './banner'
import { Divider } from './divider'
import { Kbd, KbdGroup } from './kbd'
import { RadioCard, RadioCardGroup } from './radio-card'
import { SegmentedControl, SegmentedControlItem } from './segmented-control'

describe('Kbd', () => {
  it('renders keys in a group', async () => {
    const { container } = render(
      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>,
    )
    expect(screen.getByText('K').tagName).toBe('KBD')
    await expectNoA11yViolations(container)
  })
})

describe('Banner', () => {
  it('renders tone and dismisses', async () => {
    const onDismiss = vi.fn()
    const { container } = render(
      <Banner tone="info" onDismiss={onDismiss}>
        <BannerTitle>Termine de configurar</BannerTitle>
        <BannerDescription>Falta pouco.</BannerDescription>
      </Banner>,
    )
    expect(screen.getByRole('status')).toHaveAttribute('data-tone', 'info')
    await userEvent.click(screen.getByRole('button', { name: 'Dispensar' }))
    expect(onDismiss).toHaveBeenCalledOnce()
    await expectNoA11yViolations(container)
  })
})

describe('SegmentedControl', () => {
  it('keeps one segment selected', async () => {
    const onChange = vi.fn()
    const { container } = render(
      <SegmentedControl defaultValue="day" onValueChange={onChange} aria-label="Visão">
        <SegmentedControlItem value="day">Dia</SegmentedControlItem>
        <SegmentedControlItem value="week">Semana</SegmentedControlItem>
      </SegmentedControl>,
    )
    await userEvent.click(screen.getByRole('radio', { name: 'Semana' }))
    expect(onChange).toHaveBeenLastCalledWith('week')
    await userEvent.click(screen.getByRole('radio', { name: 'Semana' }))
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('radio', { name: 'Semana' })).toHaveAttribute('data-state', 'on')
    await expectNoA11yViolations(container)
  })
})

describe('RadioCard', () => {
  it('selects a card', async () => {
    const { container } = render(
      <RadioCardGroup defaultValue="private" aria-label="Visibilidade">
        <RadioCard value="private" title="Privado" description="Só você" />
        <RadioCard value="team" title="Equipe" />
      </RadioCardGroup>,
    )
    await userEvent.click(screen.getByRole('radio', { name: /Equipe/ }))
    expect(screen.getByRole('radio', { name: /Equipe/ })).toHaveAttribute('data-state', 'checked')
    await expectNoA11yViolations(container)
  })
})

describe('Divider', () => {
  it('renders a labelled separator', () => {
    render(<Divider>ou</Divider>)
    expect(screen.getByRole('separator')).toHaveTextContent('ou')
  })
})
