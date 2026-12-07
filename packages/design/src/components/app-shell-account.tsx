'use client'

import type * as React from 'react'

import { cn } from '../lib/cn'
import { initials } from '../lib/initials'
import { MOBILE_ROUND_BUTTON } from '../lib/mobile-chrome'
import { Avatar, AvatarFallback, AvatarImage } from './avatar'
import { useSidebar } from './sidebar'

export type AppShellMobileAccount = {
  name: string | null
  secondary?: string | null
  avatarUrl?: string | null
  /** Accessible name, e.g. "Configurações". */
  label: string
  onOpen: () => void
}

// The drawer's account trigger, as the Claude app's round "KC": whatever wide
// sidebar trigger the app passes (a `SidebarMenuButton` with avatar + name +
// chevron) folds into a 44px circle showing only its first child (the avatar
// or space icon), itself made round. Apps keep passing one trigger; the DS
// decides how it looks on phones.
const MOBILE_ACCOUNT = cn(
  '[&_[data-sidebar=menu-button]]:bg-muted [&_[data-sidebar=menu-button]]:border-border/60 [&_[data-sidebar=menu-button]]:size-11 [&_[data-sidebar=menu-button]]:justify-center [&_[data-sidebar=menu-button]]:rounded-full [&_[data-sidebar=menu-button]]:border [&_[data-sidebar=menu-button]]:p-0 [&_[data-sidebar=menu-button]]:shadow-sm',
  '[&_[data-sidebar=menu-button]>*:not(:first-child)]:hidden [&_[data-sidebar=menu-button]>:first-child]:size-11 [&_[data-sidebar=menu-button]>:first-child]:rounded-full [&_[data-sidebar=menu-button]>:first-child]:bg-transparent',
  '[&_[data-slot=avatar-fallback]]:rounded-full [&_[data-slot=avatar-fallback]]:bg-transparent [&_[data-slot=avatar-fallback]]:text-base [&_[data-slot=avatar-image]]:rounded-full [&_[data-slot=sidebar-menu]]:w-auto',
)

/** The drawer's account slot: wide trigger, else initials button, else compact menu, else footer. */
export function drawerAccount(
  wide: React.ReactNode,
  mobileAccount: AppShellMobileAccount | undefined,
  account: React.ReactNode,
): { account: React.ReactNode; accountClassName: string } {
  if (wide) return { account: wide, accountClassName: 'min-w-0 flex-1' }
  if (mobileAccount)
    return {
      account: <MobileAccountButton account={mobileAccount} />,
      accountClassName: MOBILE_ACCOUNT,
    }
  return { account, accountClassName: MOBILE_ACCOUNT }
}

/** The Claude app's round "KC": the initials (or photo); tapping opens settings. */
function MobileAccountButton({ account }: { account: AppShellMobileAccount }) {
  const { setOpenMobile } = useSidebar()
  return (
    <button
      type="button"
      aria-label={account.label}
      className={MOBILE_ROUND_BUTTON}
      onClick={() => {
        setOpenMobile(false)
        account.onOpen()
      }}
    >
      <Avatar className="size-full bg-transparent">
        {account.avatarUrl ? <AvatarImage src={account.avatarUrl} alt="" /> : null}
        <AvatarFallback className="bg-transparent text-base font-medium">
          {initials(account.name, account.secondary ?? null)}
        </AvatarFallback>
      </Avatar>
    </button>
  )
}
