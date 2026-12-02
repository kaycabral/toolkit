'use client'

import { SearchIcon } from 'lucide-react'
import type * as React from 'react'

import { type NavItem } from '../lib/nav'
import { Kbd } from './kbd'
import { SidebarGroup, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from './sidebar'

export type AppShellNavLink = (
  item: NavItem,
  props: { onNavigate: () => void; children: React.ReactNode },
) => React.ReactNode

/**
 * The shell's create action: a route (`NavItem`, rendered through
 * `renderNavLink`) or a callback (`onSelect`, e.g. opening a dialog). Apps may
 * change it per route ("Nova transação" on Transações, "Novo objetivo" on
 * Objetivos).
 */
export type AppShellAction =
  | NavItem
  | {
      label: string
      icon: React.ComponentType<{ className?: string }>
      onSelect: () => void
    }

const isCallback = (
  action: AppShellAction,
): action is Extract<AppShellAction, { onSelect: () => void }> => 'onSelect' in action

/** The action's element: the app's link for a route, a button for a callback. */
export function renderAction(
  action: AppShellAction,
  renderNavLink: AppShellNavLink,
  onNavigate: () => void,
  children: React.ReactNode,
): React.ReactNode {
  if (!isCallback(action)) return renderNavLink(action, { onNavigate, children })
  return (
    <button
      type="button"
      onClick={() => {
        onNavigate()
        action.onSelect()
      }}
    >
      {children}
    </button>
  )
}

/**
 * The sidebar's search entry (Claude's "Procurar"): a row under the primary
 * action that calls `onSelect` — typically opening the `CommandDialog`.
 */
export type AppShellSearch = {
  /** Row label, e.g. "Procurar". */
  label: string
  onSelect: () => void
  /** Defaults to a magnifier. */
  icon?: React.ComponentType<{ className?: string }>
  /** Shortcut hint shown at the end of the row on md+ (e.g. "⌘K"). */
  shortcut?: string
}

// Phone nav row, sized like a native list row (Claude app): 48px tall, 17px
// label, 24px icon.
export const MOBILE_NAV_ROW = 'h-12 gap-4 rounded-xl px-3 text-base [&_svg]:size-6'

const content = (item: { icon: React.ComponentType; label: string }) => (
  <>
    <item.icon />
    <span>{item.label}</span>
  </>
)

/** Top of the sidebar list: the primary action row, then the search row. */
export function ShellTopGroup({
  primaryAction,
  search,
  renderNavLink,
  onNavigate,
  labelTooltips,
  mobile,
}: {
  primaryAction?: AppShellAction
  search?: AppShellSearch
  renderNavLink: AppShellNavLink
  onNavigate: () => void
  labelTooltips: boolean
  mobile: boolean
}) {
  if (!primaryAction && !search) return null
  return (
    // The first row of the list, like the Claude app's "new chat": same
    // height and spacing as the nav rows, in the primary button colors,
    // then the search row ("Procurar"). Their group keeps no bottom
    // padding and the first nav group no top padding, so the gap to the
    // first route is a row gap, not two group paddings.
    <SidebarGroup className="pb-0.5">
      <SidebarMenu className={mobile ? 'gap-1' : 'gap-0.5'}>
        {primaryAction ? (
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip={labelTooltips ? primaryAction.label : undefined}
              className="bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground font-medium shadow-xs"
            >
              {renderAction(primaryAction, renderNavLink, onNavigate, content(primaryAction))}
            </SidebarMenuButton>
          </SidebarMenuItem>
        ) : null}
        {search ? (
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip={labelTooltips ? search.label : undefined}
              className={mobile ? MOBILE_NAV_ROW : undefined}
              aria-keyshortcuts={search.shortcut}
              onClick={() => {
                onNavigate()
                search.onSelect()
              }}
            >
              {content({ icon: search.icon ?? SearchIcon, label: search.label })}
              {search.shortcut && !mobile ? (
                <Kbd aria-hidden className="ms-auto group-data-[collapsible=icon]:hidden">
                  {search.shortcut}
                </Kbd>
              ) : null}
            </SidebarMenuButton>
          </SidebarMenuItem>
        ) : null}
      </SidebarMenu>
    </SidebarGroup>
  )
}
