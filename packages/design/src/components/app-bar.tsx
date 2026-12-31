'use client'

import { Slot } from 'radix-ui'
import * as React from 'react'
import { createPortal } from 'react-dom'

import { useMobileState } from '../hooks/use-mobile'
import { cn } from '../lib/cn'
import { MOBILE_ACTION_PILL, MOBILE_PILL_BUTTON, MOBILE_ROUND_BUTTON } from '../lib/mobile-chrome'

// The page's own pieces of the phone chrome, as in the Claude iOS app: the
// actions on the right of the app bar (search, filters, sort…) share one pill and the screen's create
// action as a pill floating at the bottom right ("Novo projeto"). The shell
// stays generic; each route renders its own actions where it lives.

type AppBarSlot = {
  target: HTMLElement | null
  setTarget: (node: HTMLElement | null) => void
  floatingTarget: HTMLElement | null
  setFloatingTarget?: (node: HTMLElement | null) => void
}

const AppBarSlotContext = React.createContext<AppBarSlot | null>(null)

/** Provided by `AppShell`: where `AppBarActions` and `FloatingAction` portal to. */
export function AppBarSlotProvider({ children }: { children: React.ReactNode }) {
  const [target, setTarget] = React.useState<HTMLElement | null>(null)
  const [floatingTarget, setFloatingTarget] = React.useState<HTMLElement | null>(null)
  const value = React.useMemo(
    () => ({ target, setTarget, floatingTarget, setFloatingTarget }),
    [target, floatingTarget],
  )
  return <AppBarSlotContext.Provider value={value}>{children}</AppBarSlotContext.Provider>
}

/**
 * The app bar's end, registered by the phone header: one pill that holds every
 * `AppBarActions` of the page (Claude iOS: search + filter in one capsule);
 * hidden while empty.
 */
export function AppBarSlot({ className }: { className?: string }) {
  const slot = React.useContext(AppBarSlotContext)
  return (
    <div
      ref={slot?.setTarget}
      data-slot="app-bar-actions"
      className={cn(MOBILE_ACTION_PILL, className)}
    />
  )
}

/**
 * Where the shell anchors the page's `FloatingAction`: beside the scroller,
 * never inside it. Draws no box of its own; empty when the page has no pill.
 */
export function FloatingActionSlot() {
  const slot = React.useContext(AppBarSlotContext)
  return <div ref={slot?.setFloatingTarget} data-slot="floating-action-slot" className="contents" />
}

/**
 * Page actions on the right of the phone app bar (Claude app's round filter
 * button). Render it anywhere inside `AppShell`; on `md+` (no app bar) it
 * renders nothing, so pages keep their own inline controls there.
 */
export function AppBarActions({ children }: { children: React.ReactNode }) {
  const slot = React.useContext(AppBarSlotContext)
  // Mounted only while the route is shown: a route React keeps hidden
  // (`<Activity>`) runs its effects' cleanup, so its actions leave the shared
  // pill instead of staying there as hidden nodes that keep it from `:empty`.
  const [shown, setShown] = React.useState(false)
  React.useLayoutEffect(() => {
    setShown(true)
    return () => setShown(false)
  }, [])
  if (!shown || !slot?.target) return null
  return createPortal(children, slot.target)
}

/**
 * A pill of round buttons away from the app bar: what `AppBarActions` holds
 * inside it (a `FilterMenu`, say) lands in this pill instead of the bar's.
 */
export function ActionPill({
  label,
  className,
  children,
}: {
  /** Accessible name of the group. */
  label?: string
  className?: string
  children: React.ReactNode
}) {
  const slot = React.useContext(AppBarSlotContext)
  const [target, setTarget] = React.useState<HTMLElement | null>(null)
  const value = React.useMemo(
    () => ({ floatingTarget: null, ...slot, target, setTarget }),
    [slot, target],
  )
  return (
    <AppBarSlotContext.Provider value={value}>
      {/* The slot's name is what `MOBILE_PILL_BUTTON` looks for. */}
      <div
        ref={setTarget}
        role={label === undefined ? undefined : 'group'}
        aria-label={label}
        data-slot="app-bar-actions"
        className={cn(MOBILE_ACTION_PILL, 'shrink-0', className)}
      />
      {children}
    </AppBarSlotContext.Provider>
  )
}

/**
 * The screen's tools as one pill floating at the bottom centre (Apple's
 * Calendar: calendars, inbox, search), between a button on the left and the
 * `FloatingAction` on the right. Takes `AppBarActions`, and the components that
 * draw themselves there. Phones only, anchored like the `FloatingAction`.
 */
export function BottomActions({ label, children }: { label: string; children: React.ReactNode }) {
  const phone = useMobileState() !== false
  const slot = React.useContext(AppBarSlotContext)
  const { anchor, place } = usePillPlace(phone)
  if (!phone) return null
  const target = place === 'shell' ? slot?.floatingTarget : null
  const pill = (
    <ActionPill
      label={label}
      className={cn(
        'bg-popover border-border bottom-safe left-1/2 z-40 -translate-x-1/2 shadow-lg md:hidden',
        target ? 'absolute' : 'fixed',
      )}
    >
      {children}
    </ActionPill>
  )
  const placed = target ? createPortal(pill, target) : pill
  return (
    <>
      <span ref={anchor} hidden />
      {place === 'hidden' ? null : placed}
    </>
  )
}

/**
 * Round icon button of the app bar; give it an `aria-label`. `indicator`
 * marks "something is on" (a filter applied): the button takes the
 * interactive blue, as the filter button does on larger screens.
 */
export function AppBarButton({
  className,
  asChild = false,
  indicator = false,
  children,
  ...props
}: React.ComponentProps<'button'> & { asChild?: boolean; indicator?: boolean }) {
  const Comp = asChild ? Slot.Root : 'button'
  return (
    <Comp
      data-slot="app-bar-button"
      data-indicator={indicator || undefined}
      type={asChild ? undefined : 'button'}
      className={cn(
        MOBILE_ROUND_BUTTON,
        MOBILE_PILL_BUTTON,
        'data-indicator:bg-interactive/10 data-indicator:text-interactive data-indicator:border-interactive/20 data-indicator:hover:bg-interactive/15 data-indicator:active:bg-interactive/15',
        className,
      )}
      {...props}
    >
      {children}
    </Comp>
  )
}

/** A pill in one of these belongs to the section, not to the screen: it stays where it was rendered. */
const SECTION = '[data-slot=card], [role=dialog]'

/**
 * Where the pill goes. `hidden`: its route is one React keeps mounted but
 * hidden (`<Activity>` runs the effects' cleanup). It must leave the document
 * then, or an `EmptyState` of the visible route takes it for the page's own
 * pill and holds its action back.
 */
type PillPlace = 'initial' | 'section' | 'shell' | 'hidden'

function usePillPlace(enabled: boolean) {
  const anchor = React.useRef<HTMLSpanElement>(null)
  const [place, setPlace] = React.useState<PillPlace>('initial')
  React.useLayoutEffect(() => {
    if (!enabled) return
    setPlace(anchor.current?.closest(SECTION) ? 'section' : 'shell')
    return () => setPlace('hidden')
  }, [enabled])
  return { anchor, place }
}

/**
 * The screen's create action as the Claude app's floating pill ("+ Novo
 * projeto"): bottom right, over the content, clear of the home indicator.
 * Phones only, on the shell's own `isMobile` signal: on larger screens it
 * renders nothing and the page header keeps its button (before hydration CSS
 * hides it on `md+`). Inside `AppShell` it is anchored to the shell, out of the
 * scroller, as the app bar is. `asChild` renders the app's link instead of a
 * button. `size="icon"` is the icon alone, round (give it an `aria-label`), for
 * a screen with other things floating beside it.
 */
export function FloatingAction({
  className,
  asChild = false,
  size = 'default',
  ...props
}: React.ComponentProps<'button'> & { asChild?: boolean; size?: 'default' | 'icon' }) {
  const phone = useMobileState() !== false
  const slot = React.useContext(AppBarSlotContext)
  const { anchor, place } = usePillPlace(phone)
  if (!phone) return null
  const target = place === 'shell' ? slot?.floatingTarget : null
  const Comp = asChild ? Slot.Root : 'button'
  const pill = (
    <Comp
      data-slot="floating-action"
      type={asChild ? undefined : 'button'}
      className={cn(
        'bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring/50 bottom-safe right-4 z-40 inline-flex h-11 items-center gap-2 rounded-full px-4 text-base font-medium shadow-lg outline-none focus-visible:ring-3 md:hidden [&_svg]:size-5 [&_svg]:shrink-0',
        size === 'icon' && 'w-11 justify-center px-0',
        target ? 'absolute' : 'fixed',
        className,
      )}
      {...props}
    />
  )
  const placed = target ? createPortal(pill, target) : pill
  return (
    <>
      <span ref={anchor} hidden />
      {place === 'hidden' ? null : placed}
    </>
  )
}
