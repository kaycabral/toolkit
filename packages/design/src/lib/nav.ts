import type { LucideIcon } from 'lucide-react'

export type NavMatch = 'exact' | 'prefix'

/** One quick action offered at the end of a sidebar row (e.g. "Novo cliente"). */
export type NavRowAction = {
  label: string
  icon?: LucideIcon
  onSelect: () => void
  /** Draws a divider above this action in the menu. */
  separatorBefore?: boolean
}

/**
 * Quick actions of a sidebar row: a "+" at the end of the row, shown on hover.
 * One action runs on click; several open a menu.
 */
export type NavRowActions = {
  /** Accessible name of the "+" (e.g. "Novo em Clientes"); also the tooltip when there are several actions. */
  label: string
  items: readonly NavRowAction[]
}

export type NavItem = {
  href: string
  label: string
  icon: LucideIcon
  /** Small marker after the label (e.g. a lock on a plan-gated page); the page icon stays. */
  trailingIcon?: LucideIcon
  match: NavMatch
  /** Desktop-only "+" at the end of the row (callbacks only, no routing). */
  rowActions?: NavRowActions
  children?: NavItem[]
}

export type NavSection = {
  label: string
  items: NavItem[]
}

export function isActive(item: NavItem, pathname: string): boolean {
  // A nav href may carry a query (e.g. a pre-filtered link like
  // `/orders?status=open`); active-matching is purely about the path, so the
  // item stays highlighted on any query (or none) of that route.
  const queryIndex = item.href.indexOf('?')
  const path = queryIndex === -1 ? item.href : item.href.slice(0, queryIndex)
  if (item.match === 'exact') return pathname === path
  return pathname === path || pathname.startsWith(`${path}/`)
}

export function hasActiveChild(item: NavItem, pathname: string): boolean {
  return item.children?.some((c) => isActive(c, pathname)) ?? false
}
