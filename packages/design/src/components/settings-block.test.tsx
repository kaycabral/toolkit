import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PageToolbar } from './page-toolbar'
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

describe('SettingsBlock asChild', () => {
  it('styles its child form instead of wrapping it', () => {
    render(
      <SettingsBlock asChild>
        <form aria-label="Certificado">campos</form>
      </SettingsBlock>,
    )
    expect(screen.getByRole('form', { name: 'Certificado' })).toHaveAttribute(
      'data-slot',
      'settings-block',
    )
  })
})

describe('PageToolbar', () => {
  it('renders the start side only when given', () => {
    const { rerender } = render(<PageToolbar start={<span>abas</span>}>fim</PageToolbar>)
    expect(screen.getByText('abas')).toBeInTheDocument()
    rerender(<PageToolbar>fim</PageToolbar>)
    expect(screen.queryByText('abas')).not.toBeInTheDocument()
    expect(screen.getByText('fim')).toBeInTheDocument()
  })
})
