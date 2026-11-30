'use client'

import { initials } from '../lib/initials'
import { Avatar, AvatarFallback, AvatarImage } from './avatar'
import { SettingsGroup, SettingsItem } from './settings-dialog'

/*
 * The standard "Account" section of the settings modal, as the Claude app
 * lays it out: a profile group (photo, name, e-mail). Signing out stays in
 * the user menu, as in the Claude app. Apps add their own groups as children.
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
}

const DEFAULT_LABELS: AccountSettingsLabels = {
  profile: 'Perfil',
  photo: 'Foto de perfil',
  name: 'Nome',
  email: 'E-mail',
}

export function AccountSettings({
  account,
  labels: labelsProp,
  profileRows,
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
}) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  return (
    <>
      <SettingsGroup title={labels.profile}>
        <SettingsItem label={labels.photo}>
          <Avatar size="lg">
            {account.avatarUrl ? (
              <AvatarImage src={account.avatarUrl} alt={account.name ?? account.email ?? ''} />
            ) : null}
            <AvatarFallback>{initials(account.name, account.email)}</AvatarFallback>
          </Avatar>
        </SettingsItem>
        {account.name && profileRows === undefined ? (
          <SettingsItem label={labels.name}>
            <span className="text-muted-foreground truncate text-sm">{account.name}</span>
          </SettingsItem>
        ) : null}
        {account.email ? (
          <SettingsItem label={labels.email}>
            <span className="text-muted-foreground truncate text-sm">{account.email}</span>
          </SettingsItem>
        ) : null}
        {profileRows}
      </SettingsGroup>
      {children}
    </>
  )
}
