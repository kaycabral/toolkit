'use client'

import type * as React from 'react'

import { initials } from '../lib/initials'

import { Avatar, AvatarFallback, AvatarImage } from './avatar'
import { Button } from './button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown-menu'

/**
 * @deprecated Use {@link initials}; this alias will be removed in the next minor.
 */
export function userMenuInitials(name: string | null, secondary: string | null): string {
  return initials(name, secondary)
}

export type UserMenuProps = {
  /** Primary identity line (display name). */
  name: string | null
  /** Secondary identity line (email / handle). */
  secondary?: string | null
  /** Avatar image; falls back to initials when absent. */
  avatarUrl?: string | null
  /** Accessible label for the avatar trigger (localize per app). */
  triggerLabel?: string
  /** Custom trigger. When given, it replaces the default compact avatar button
   * (e.g. a wide sidebar-footer button showing avatar + name + email + chevron).
   * It is wrapped in `DropdownMenuTrigger asChild`, so it must forward props and
   * ref to a single focusable element. Defaults to the compact avatar button. */
  trigger?: React.ReactNode
  /** Dropdown alignment relative to the trigger. */
  align?: React.ComponentProps<typeof DropdownMenuContent>['align']
  /** Account actions (`DropdownMenuItem`…) under the identity header. Sign-out
   * and any links are wired by the consumer — this component is presentation. */
  children: React.ReactNode
}

// Account menu: a compact avatar button anchored at the header's right edge
// (Google-style) that opens a dropdown with the identity header + the consumer's
// account actions. Presentation only — auth/routing wiring stays in the app and
// is injected as `children`. The avatar is the design's `default` size (32px —
// the same size Google and most apps use for the account avatar) inside a
// slightly larger ghost target (`icon-lg`, 36px) for a subtle hover ring, both
// on-scale tokens. Mirrors `AppShell`: shared chrome, injected behavior.
/**
 * Width of the account menu's popup (17rem, 272px — the Claude app's). Apps
 * composing their own account menu (e.g. with a context switcher) use it on
 * their `DropdownMenuContent` so every app's menu has the same size.
 */
export const USER_MENU_WIDTH = 'w-68'

/**
 * Who is signed in, on top of an account menu (name over e-mail, optionally
 * with the avatar). `UserMenu` draws it; apps composing their own account
 * menu put it first in their `DropdownMenuContent`.
 */
export function DropdownMenuAccountHeader({
  name,
  secondary = null,
  avatarUrl,
}: {
  name: string | null
  secondary?: string | null
  /** Pass it (even `null`) to show the avatar beside the identity. */
  avatarUrl?: string | null
}) {
  return (
    <DropdownMenuLabel
      data-slot="dropdown-menu-account-header"
      className="flex items-center gap-2 font-normal"
    >
      {avatarUrl === undefined ? null : (
        <Avatar size="default">
          {avatarUrl ? <AvatarImage src={avatarUrl} alt={name ?? secondary ?? ''} /> : null}
          <AvatarFallback>{initials(name, secondary)}</AvatarFallback>
        </Avatar>
      )}
      <span className="flex min-w-0 flex-col gap-1">
        {name ? <span className="text-foreground truncate text-sm font-medium">{name}</span> : null}
        {secondary ? <span className="truncate text-xs">{secondary}</span> : null}
      </span>
    </DropdownMenuLabel>
  )
}

export function UserMenu({
  name,
  secondary = null,
  avatarUrl = null,
  triggerLabel = 'Account',
  trigger,
  align = 'end',
  children,
}: UserMenuProps) {
  return (
    // Non-modal: a user menu must not lock body scroll (Radix's modal default
    // applies react-remove-scroll, which under a document-scroll layout made the
    // sticky header vanish). Harmless belt-and-suspenders now that the shell is
    // viewport-locked, and correct UX regardless.
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        {trigger ?? (
          <Button
            variant="ghost"
            size="icon-lg"
            // Phones: a 44px touch target, like the Claude app's avatar.
            className="rounded-full max-md:size-11"
            aria-label={triggerLabel}
          >
            <Avatar size="default" className="max-md:size-11">
              {avatarUrl ? <AvatarImage src={avatarUrl} alt={name ?? secondary ?? ''} /> : null}
              <AvatarFallback>{initials(name, secondary)}</AvatarFallback>
            </Avatar>
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className={USER_MENU_WIDTH}>
        {name || secondary ? (
          <>
            <DropdownMenuAccountHeader name={name} secondary={secondary} />
            <DropdownMenuSeparator />
          </>
        ) : null}
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
