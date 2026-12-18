import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { SettingsBlock, SettingsGroup, SettingsStack } from './settings-dialog'

describe('SettingsBlock and SettingsStack', () => {
  it('puts a non-row block in a group, inside a stack of groups', () => {
    render(
      <SettingsStack role="group" aria-label="Unidade">
        <SettingsGroup title="Endereço">
          <SettingsBlock>form</SettingsBlock>
        </SettingsGroup>
      </SettingsStack>,
    )
    expect(screen.getByText('form')).toHaveAttribute('data-slot', 'settings-block')
    expect(screen.getByRole('group', { name: 'Unidade' })).toContainElement(
      screen.getByText('form'),
    )
  })
})
