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

type Peek = {
  peeking: boolean
  show: () => void
  hideSoon: () => void
  hideNow: () => void
  /** The peeking sidebar's container (to tell a popup opened from it). */
  containerRef: React.RefObject<HTMLDivElement | null>
}

/** A menu (or popover) opened from the sidebar is on screen: its trigger is open. */
export function hasOpenPopup(container: HTMLElement | null): boolean {
  return container?.querySelector('[data-state="open"]') != null
}

/** A click inside the sidebar or inside a popup it opened (portaled content). */
export function isInsidePeek(target: EventTarget | null, container: HTMLElement | null): boolean {
  if (!(target instanceof Element)) return false
  return (
    (container?.contains(target) ?? false) ||
    target.closest('[data-radix-popper-content-wrapper]') !== null
  )
}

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
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const outsideClick = React.useRef<((event: PointerEvent) => void) | null>(null)
  const stopHolding = () => {
    if (outsideClick.current !== null) {
      document.removeEventListener('pointerdown', outsideClick.current, true)
    }
    outsideClick.current = null
  }
  const clear = () => {
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = null
    stopHolding()
  }
  // The pointer left while a menu opened from the sidebar is open (e.g. the
  // account menu): keep the sidebar until a click lands outside both, as in
  // the Claude app — closing it would leave the menu floating alone.
  const holdUntilOutsideClick = () => {
    stopHolding()
    const listener = (event: PointerEvent) => {
      if (isInsidePeek(event.target, containerRef.current)) return
      stopHolding()
      setPeeking(false)
    }
    outsideClick.current = listener
    document.addEventListener('pointerdown', listener, true)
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
        timer.current = setTimeout(() => {
          timer.current = null
          if (hasOpenPopup(containerRef.current)) holdUntilOutsideClick()
          else setPeeking(false)
        }, PEEK_CLOSE_DELAY)
      },
      hideNow: () => {
        clear()
        setPeeking(false)
      },
      containerRef,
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
  const { peeking, show, hideSoon, containerRef } = usePeek()
  return (
    <Sidebar
      ref={containerRef}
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

/** The slice of the browser's Navigation API the toolbar reads. */
type HistoryNavigation = {
  canGoBack: boolean
  canGoForward: boolean
  addEventListener: (type: 'currententrychange', listener: () => void) => void
  removeEventListener: (type: 'currententrychange', listener: () => void) => void
}

const browserNavigation = (): HistoryNavigation | undefined =>
  (window as Window & { navigation?: HistoryNavigation }).navigation

const subscribeHistory = (onChange: () => void) => {
  const navigation = browserNavigation()
  navigation?.addEventListener('currententrychange', onChange)
  return () => navigation?.removeEventListener('currententrychange', onChange)
}

// `back|forward`, each `1`/`0`; `?` where the browser cannot tell (no
// Navigation API, or the server render): the buttons then stay enabled.
const historySnapshot = () => {
  const navigation = browserNavigation()
  if (navigation === undefined) return '?'
  return `${navigation.canGoBack ? 1 : 0}|${navigation.canGoForward ? 1 : 0}`
}

/**
 * Whether the browser history can go back / forward, from the Navigation API
 * (`navigation.canGoBack` / `canGoForward`, updated on every entry change —
 * router pushes included). Router-agnostic: it reads the browser, not the app.
 */
function useHistoryMoves(): { back: boolean; forward: boolean } {
  const snapshot = React.useSyncExternalStore(subscribeHistory, historySnapshot, () => '?')
  if (snapshot === '?') return { back: true, forward: true }
  return { back: snapshot.startsWith('1'), forward: snapshot.endsWith('1') }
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
  onBack,
  onForward,
  className,
}: {
  labels?: Partial<AppToolbarLabels>
  /** Replaces the browser's history back (the button then stays enabled). */
  onBack?: () => void
  /** Replaces the browser's history forward (the button then stays enabled). */
  onForward?: () => void
  /** E.g. `h-14` to line up with a 56px header (default `h-12`). */
  className?: string
}) {
  const labels = { ...DEFAULT_TOOLBAR_LABELS, ...labelsProp }
  const { open, toggleSidebar } = useSidebar()
  const { show, hideSoon, hideNow } = usePeek()
  const toggleLabel = open ? labels.hide : labels.show
  // Like the Claude app: with nowhere to go, back/forward are disabled.
  const moves = useHistoryMoves()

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
        <TooltipContent side="right">
          {toggleLabel} <kbd className="ml-1 opacity-70">{labels.shortcut}</kbd>
        </TooltipContent>
      </Tooltip>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={labels.back}
        disabled={onBack === undefined && !moves.back}
        onClick={onBack ?? (() => window.history.back())}
      >
        <ChevronLeft aria-hidden />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={labels.forward}
        disabled={onForward === undefined && !moves.forward}
        onClick={onForward ?? (() => window.history.forward())}
      >
        <ChevronRight aria-hidden />
      </Button>
    </div>
  )
}
