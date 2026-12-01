'use client'

import { Trash2 } from 'lucide-react'
import * as React from 'react'

import { useIsMobile } from '../hooks/use-mobile'
import { initials } from '../lib/initials'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './alert-dialog'
import { Avatar, AvatarFallback, AvatarImage } from './avatar'
import { Button } from './button'
import { SettingsGroup, SettingsItem } from './settings-dialog'

/*
 * The standard "Account" section of the settings modal, as the Claude app
 * lays it out: a profile group (photo, name, e-mail), the app's groups, and
 * "Excluir conta" as the very last row. Signing out stays in the user menu,
 * as in the Claude app. Apps add their own groups as children.
 */

export type SettingsAccount = {
  name: string | null
  email: string | null
  avatarUrl: string | null
}

export type AccountSettingsLabels = {
  profile: string
  photo: string
  name: string
  email: string
  editPhoto: string
  deleteAccount: string
  deleteTitle: string
  deleteDescription: string
  deleteConfirm: string
  cancel: string
}

const DEFAULT_LABELS: AccountSettingsLabels = {
  profile: 'Perfil',
  photo: 'Foto de perfil',
  name: 'Nome',
  email: 'E-mail',
  editPhoto: 'Editar foto',
  deleteAccount: 'Excluir conta',
  deleteTitle: 'Excluir sua conta?',
  deleteDescription:
    'Sua conta e todos os seus dados serão apagados para sempre. Isso não pode ser desfeito.',
  deleteConfirm: 'Excluir conta',
  cancel: 'Cancelar',
}

export type DeleteAccountResult = { ok: true } | { ok: false; error: string }

export function AccountSettings({
  account,
  labels: labelsProp,
  profileRows,
  onDeleteAccount,
  onEditPhoto,
  children,
}: {
  account: SettingsAccount
  labels?: Partial<AccountSettingsLabels>
  /**
   * The app's editable profile rows (`SettingsItem`s: full name, phone…),
   * inside the same Perfil group after the photo — everything about the person
   * in one place, as in the Claude app. With them, the read-only Nome row is
   * left out (the app edits the name).
   */
  profileRows?: React.ReactNode
  /** App-specific groups, after the profile. */
  children?: React.ReactNode
  /**
   * Deletes the account (the app's server action). With it, "Excluir conta"
   * is the last row of the section, behind a confirmation — every app must
   * let people erase their account (LGPD).
   */
  onDeleteAccount?: () => Promise<DeleteAccountResult>
  /** Phones: an "Editar foto" button under the big photo (the app opens its picker). */
  onEditPhoto?: () => void
}) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const mobile = useIsMobile()
  const photo = (size: 'lg' | 'hero') => (
    <Avatar size="lg" className={size === 'hero' ? 'size-24 text-3xl' : undefined}>
      {account.avatarUrl ? (
        <AvatarImage src={account.avatarUrl} alt={account.name ?? account.email ?? ''} />
      ) : null}
      <AvatarFallback className={size === 'hero' ? 'text-3xl' : undefined}>
        {initials(account.name, account.email)}
      </AvatarFallback>
    </Avatar>
  )
  return (
    <>
      {/* Phones: the big photo on top and no e-mail row, as the Claude app's Perfil. */}
      {mobile ? (
        <div data-slot="account-hero" className="flex flex-col items-center gap-3">
          {photo('hero')}
          {onEditPhoto ? (
            <Button variant="outline" className="rounded-full" onClick={onEditPhoto}>
              {labels.editPhoto}
            </Button>
          ) : null}
        </div>
      ) : null}
      <SettingsGroup title={labels.profile}>
        {mobile ? null : <SettingsItem label={labels.photo}>{photo('lg')}</SettingsItem>}
        {account.name && profileRows === undefined ? (
          <SettingsItem label={labels.name}>
            <span className="text-muted-foreground truncate text-sm">{account.name}</span>
          </SettingsItem>
        ) : null}
        {account.email && !mobile ? (
          <SettingsItem label={labels.email}>
            <span className="text-muted-foreground truncate text-sm">{account.email}</span>
          </SettingsItem>
        ) : null}
        {profileRows}
      </SettingsGroup>
      {children}
      {onDeleteAccount ? <DeleteAccount labels={labels} onDelete={onDeleteAccount} /> : null}
    </>
  )
}

function DeleteAccount({
  labels,
  onDelete,
}: {
  labels: AccountSettingsLabels
  onDelete: () => Promise<DeleteAccountResult>
}) {
  const [open, setOpen] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [pending, startTransition] = React.useTransition()
  return (
    <SettingsGroup>
      <SettingsItem
        label={
          <button
            type="button"
            className="text-destructive flex w-full cursor-pointer items-center gap-3 text-left"
            onClick={() => {
              setError(null)
              setOpen(true)
            }}
          >
            <Trash2 className="size-5 shrink-0" aria-hidden />
            {labels.deleteAccount}
          </button>
        }
      />
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{labels.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>{labels.deleteDescription}</AlertDialogDescription>
          </AlertDialogHeader>
          {error ? (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>{labels.cancel}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={pending}
              onClick={(event) => {
                event.preventDefault()
                startTransition(async () => {
                  const result = await onDelete()
                  if (result.ok) setOpen(false)
                  else setError(result.error)
                })
              }}
            >
              {labels.deleteConfirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SettingsGroup>
  )
}
