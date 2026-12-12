'use client'

import { House, SearchIcon } from 'lucide-react'
import type * as React from 'react'

import { cn } from '../lib/cn'
import { MOBILE_ROUND_BUTTON } from '../lib/mobile-chrome'
import { type AppShellNavLink, type AppShellSearch } from './app-shell-top'

/** The app's name on top of the phone drawer, linking to the app's home. */
export type AppShellAppName = { label: string; href: string }

/**
 * Phones: the search as a round magnifier at the right of the app name, on
 * top of the drawer (Claude's drawer header).
 */
function MobileSearchButton({
  search,
  onNavigate,
  pushed,
}: {
  search: AppShellSearch
  onNavigate: () => void
  pushed: boolean
}) {
  const Icon = search.icon ?? SearchIcon
  return (
    <button
      type="button"
      data-slot="mobile-search"
      aria-label={search.label}
      className={cn(MOBILE_ROUND_BUTTON, pushed && 'ml-auto')}
      onClick={() => {
        onNavigate()
        search.onSelect()
      }}
    >
      <Icon aria-hidden />
    </button>
  )
}

/** Top row of the phone drawer: the brand or the app name, the mode switch and the search. */
export function DrawerTop({
  brand,
  appName,
  search,
  modeSwitch,
  renderNavLink,
  onNavigate,
}: {
  brand?: React.ReactNode
  appName?: AppShellAppName
  search?: AppShellSearch
  modeSwitch?: React.ReactNode
  renderNavLink: AppShellNavLink
  onNavigate: () => void
}) {
  if (!brand && !appName && !search && !modeSwitch) return null
  return (
    <div data-slot="mobile-drawer-top" className="flex min-h-11 items-center gap-2">
      {brand ? <div className="flex items-center gap-2 text-2xl font-semibold">{brand}</div> : null}
      {appName && !brand ? (
        <div data-slot="mobile-app-name" className="flex min-w-0 items-center">
          {renderNavLink(
            { href: appName.href, label: appName.label, icon: House, match: 'exact' },
            {
              onNavigate,
              children: <span className="truncate text-2xl font-semibold">{appName.label}</span>,
            },
          )}
        </div>
      ) : null}
      {modeSwitch ? (
        <div data-slot="mobile-mode-switch" className="ml-auto flex items-center">
          {modeSwitch}
        </div>
      ) : null}
      {search ? (
        <MobileSearchButton search={search} onNavigate={onNavigate} pushed={!modeSwitch} />
      ) : null}
    </div>
  )
}
