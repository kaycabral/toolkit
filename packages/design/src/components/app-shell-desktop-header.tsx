'use client'

import type * as React from 'react'

import { cn } from '../lib/cn'
import { SidebarHeader, useSidebar } from './sidebar'
import { useSidebarPeek } from './sidebar-peek'

/**
 * The mode toggle on top of the desktop sidebar. Offcanvas: pinned in the
 * fixed toolbar's row at the sidebar's right edge, out of the flow, and only
 * while the sidebar is on screen (open or peeking). `icon`: at the right of
 * the header, hidden on the icon rail.
 */
function SidebarModeSwitch({
  toolbar,
  row,
  children,
}: {
  toolbar: boolean
  row: string
  children: React.ReactNode
}) {
  const { open } = useSidebar()
  const { peeking } = useSidebarPeek()
  if (!toolbar) {
    return (
      <div
        data-slot="sidebar-mode-switch"
        className="ml-auto flex items-center group-data-[collapsible=icon]:hidden"
      >
        {children}
      </div>
    )
  }
  if (!open && !peeking) return null
  return (
    <div
      data-slot="sidebar-mode-switch"
      className={cn('absolute top-0 right-2 z-10 hidden items-center md:flex', row)}
    >
      {children}
    </div>
  )
}

/**
 * Top of the desktop sidebar: the brand and the mode switch. Offcanvas, the
 * fixed toolbar sits on top of it (`toolbarRow` leaves its row free); with no
 * brand the header is only that row, so the list starts right under the
 * toolbar, as in the Claude app.
 */
export function DesktopSidebarHeader({
  brand,
  modeSwitch,
  toolbarRow,
  toolbar,
  row,
}: {
  brand?: React.ReactNode
  modeSwitch?: React.ReactNode
  /** Top padding reserving the toolbar's row (offcanvas). */
  toolbarRow?: string
  /** Offcanvas: the fixed toolbar owns the top row. */
  toolbar: boolean
  /** Height of the toolbar's row. */
  row: string
}) {
  return (
    <SidebarHeader
      className={cn(
        'relative',
        toolbarRow,
        !brand && (toolbar || !modeSwitch) && 'p-0',
        !toolbar && modeSwitch && 'flex-row items-center',
      )}
    >
      {brand ? <div className="flex items-center gap-2 px-2 py-1.5">{brand}</div> : null}
      {modeSwitch ? (
        <SidebarModeSwitch toolbar={toolbar} row={row}>
          {modeSwitch}
        </SidebarModeSwitch>
      ) : null}
    </SidebarHeader>
  )
}
