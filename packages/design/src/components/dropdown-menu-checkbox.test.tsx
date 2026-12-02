import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from './dropdown-menu'

describe('DropdownMenuCheckboxItem checkbox indicator', () => {
  it('draws the box with and without a count', async () => {
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem indicator="checkbox" checked>
            Documentos
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem indicator="checkbox" checked={false} meta={2}>
            Planilhas
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
    expect(screen.getByRole('menuitemcheckbox', { name: 'Documentos' })).toBeChecked()
    expect(screen.getByRole('menuitemcheckbox', { name: 'Planilhas2' })).not.toBeChecked()
  })
})
