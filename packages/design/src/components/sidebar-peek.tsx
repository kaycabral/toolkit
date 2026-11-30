'use client'

import { ChevronLeft, ChevronRight, PanelLeft } from 'lucide-react'
import * as React from 'react'

import { cn } from '../lib/cn'
import { Button } from './button'
import { Sidebar, SidebarRail, useSidebar } from './sidebar'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip'

/*
 * The Claude-app sidebar behavior. Collapsed, the sidebar is fully
 * off-canvas; hovering the toggle or the window's left edge slides it in over
 * the content ("peek") until the pointer leaves it, and clicking the toggle
 * (or the rail) pins it open (Ctrl/⌘+B too); pinned, the rail collapses it. A
 * fixed toolbar on the top left holds the toggle and history back/forward.
 * `AppShell` wires it all; apps composing their own shell use the parts.
 */

/** Pointer grace before a peek closes (crossing gaps, small overshoots). */
const PEEK_CLOSE_DELAY = 250

type Peek = { peeking: boolean; show: () => void; hideSoon: () => void; hideNow: () => void }

const PeekContext = React.createContext<Peek | null>(null)

function usePeek(): Peek {
  const peek = React.useContext(PeekContext)
  if (peek === null) throw new Error('usePeek must be used within <SidebarPeekProvider>')
  return peek
}

/** Whether the collapsed sidebar is peeking over the content right now. */
export function useSidebarPeek(): { peeking: boolean } {
  return { peeking: usePeek().peeking }
}

/** Goes inside `SidebarProvider`, around `PeekSidebar` and `AppToolbar`. */
export function SidebarPeekProvider({ children }: { children: React.ReactNode }) {
  const { open, isMobile } = useSidebar()
  const [peeking, setPeeking] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const clear = () => {
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = null
  }
  const value = React.useMemo<Peek>(
    () => ({
      peeking: peeking && !open && !isMobile,
      show: () => {
        clear()
        setPeeking(true)
      },
      hideSoon: () => {
        clear()
        timer.current = setTimeout(() => setPeeking(false), PEEK_CLOSE_DELAY)
      },
      hideNow: () => {
        clear()
        setPeeking(false)
      },
    }),
    [peeking, open, isMobile],
  )
  React.useEffect(() => clear, [])
  return <PeekContext.Provider value={value}>{children}</PeekContext.Provider>
}

/**
 * The DS `Sidebar`, off-canvas when collapsed, that slides in over the
 * content while peeking. Its rail starts a peek from the window's left edge.
 */
export function PeekSidebar({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const { open } = useSidebar()
  const { peeking, show, hideSoon } = usePeek()
  return (
    <Sidebar
      collapsible="offcanvas"
      data-peeking={peeking || undefined}
      onMouseEnter={peeking ? show : undefined}
      onMouseLeave={peeking ? hideSoon : undefined}
      className={cn(peeking && '!left-0 z-40 shadow-xl', className)}
      {...props}
    >
      {children}
      {/* The edge. Collapsed, the rail sits on the window's left edge: hovering
          it peeks and clicking pins (still collapsed, so toggling opens).
          Pinned, it is the sidebar's border and clicking collapses. */}
      <SidebarRail onMouseEnter={open ? undefined : show} />
    </Sidebar>
  )
}

export type AppToolbarLabels = {
  show: string
  hide: string
  back: string
  forward: string
  /** Shortcut hint in the toggle's tooltip. */
  shortcut: string
}

const DEFAULT_TOOLBAR_LABELS: AppToolbarLabels = {
  show: 'Mostrar barra lateral',
  hide: 'Ocultar barra lateral',
  back: 'Voltar',
  forward: 'Avançar',
  shortcut: 'Ctrl+B',
}

/** Space the fixed toolbar takes on top of the sidebar and the content (md+). */
export const APP_TOOLBAR_HEIGHT = 'h-12'

/**
 * Fixed on the top left (md+): the sidebar toggle (hover peeks, click pins)
 * and the history back/forward buttons. Leave `APP_TOOLBAR_HEIGHT` free at the
 * top of the sidebar and of the content.
 */
export function AppToolbar({
  labels: labelsProp,
  onBack = () => window.history.back(),
  onForward = () => window.history.forward(),
  className,
}: {
  labels?: Partial<AppToolbarLabels>
  onBack?: () => void
  onForward?: () => void
  /** E.g. `h-14` to line up with a 56px header (default `h-12`). */
  className?: string
}) {
  const labels = { ...DEFAULT_TOOLBAR_LABELS, ...labelsProp }
  const { open, toggleSidebar } = useSidebar()
  const { show, hideSoon, hideNow } = usePeek()
  const toggleLabel = open ? labels.hide : labels.show

  return (
    <div
      data-slot="app-toolbar"
      className={cn(
        'fixed top-0 left-0 z-50 hidden items-center gap-0.5 px-2 md:flex',
        APP_TOOLBAR_HEIGHT,
        className,
      )}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={toggleLabel}
            aria-expanded={open}
            onMouseEnter={open ? undefined : show}
            onMouseLeave={open ? undefined : hideSoon}
            onClick={() => {
              hideNow()
              toggleSidebar()
            }}
          >
            <PanelLeft aria-hidden />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          {toggleLabel} <kbd className="ml-1 opacity-70">{labels.shortcut}</kbd>
        </TooltipContent>
      </Tooltip>
      <Button variant="ghost" size="icon-sm" aria-label={labels.back} onClick={onBack}>
        <ChevronLeft aria-hidden />
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label={labels.forward} onClick={onForward}>
        <ChevronRight aria-hidden />
      </Button>
    </div>
  )
}
