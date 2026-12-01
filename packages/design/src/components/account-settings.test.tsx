import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { AccountSettings, type DeleteAccountResult } from './account-settings'

const account = { name: 'Kay Cabral', email: 'kay@example.com', avatarUrl: null }

describe('AccountSettings', () => {
  it('shows name and e-mail, and no delete row without onDeleteAccount', () => {
    render(<AccountSettings account={account} />)
    expect(screen.getByText('Kay Cabral')).toBeInTheDocument()
    expect(screen.getByText('kay@example.com')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Excluir conta' })).not.toBeInTheDocument()
  })

  it('leaves the name to the app rows when given', () => {
    render(<AccountSettings account={account} profileRows={<p>linha do app</p>} />)
    expect(screen.queryByText('Kay Cabral')).not.toBeInTheDocument()
    expect(screen.getByText('linha do app')).toBeInTheDocument()
  })

  it('deletes the account last, behind a confirmation that shows a failure', async () => {
    const user = userEvent.setup()
    const onDelete = vi
      .fn<() => Promise<DeleteAccountResult>>()
      .mockResolvedValueOnce({ ok: false, error: 'Tente de novo.' })
      .mockResolvedValueOnce({ ok: true })
    render(
      <AccountSettings account={account} onDeleteAccount={onDelete}>
        <p>grupo do app</p>
      </AccountSettings>,
    )
    const row = screen.getByRole('button', { name: 'Excluir conta' })
    expect(screen.getByText('grupo do app').compareDocumentPosition(row)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )

    await user.click(row)
    const dialog = await screen.findByRole('alertdialog', { name: 'Excluir sua conta?' })
    await user.click(screen.getByRole('button', { name: 'Excluir conta', hidden: false }))
    await waitFor(() => expect(onDelete).toHaveBeenCalledOnce())
    expect(await screen.findByRole('alert', {}, { timeout: 5000 })).toHaveTextContent(
      'Tente de novo.',
    )
    expect(dialog).toBeInTheDocument()

    const confirm = screen
      .getAllByRole('button', { name: 'Excluir conta' })
      .find((b) => dialog.contains(b))
    await user.click(confirm ?? document.body)
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    expect(onDelete).toHaveBeenCalledTimes(2)
  })

  it('cancels without deleting', async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn<() => Promise<DeleteAccountResult>>()
    render(<AccountSettings account={account} onDeleteAccount={onDelete} />)
    await user.click(screen.getByRole('button', { name: 'Excluir conta' }))
    await user.click(await screen.findByRole('button', { name: 'Cancelar' }))
    expect(onDelete).not.toHaveBeenCalled()
  })
})
